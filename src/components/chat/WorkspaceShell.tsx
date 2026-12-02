"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  api,
  useCancelInvestigationMutation,
  useCreateChatMutation,
  useGetChatsQuery,
  useGetDatabasesQuery,
  useGetMeQuery,
  useGetMessagesQuery,
  useGetUsageQuery,
  useGetWorkspacesQuery,
  useRetryMessageMutation,
  useSendMessageMutation,
} from "@/lib/api/apiSlice";
import { useAppDispatch } from "@/lib/hooks";
import { getDefaultWorkspaceId } from "@/lib/hooks/useDefaultWorkspacePath";
import type { Chat, ChatMessage, DatabaseConnection, PendingQuestion, RetryMode, Workspace } from "@/lib/types";
import GoogleLoginButton from "@/components/GoogleLoginButton";
import ChatSidebar from "@/components/chat/sidebar/ChatSidebar";
import type { SidebarTab } from "@/components/chat/sidebar/types";
import ConnectDatabaseModal from "@/components/database/ConnectDatabaseModal";
import MessageList from "@/components/chat/MessageList";
import InputBar from "@/components/chat/InputBar";
import ChatLanding from "@/components/chat/ChatLanding";
import EmptyChatComposer from "@/components/chat/EmptyChatComposer";
import DashboardPanel, { type RightSection } from "@/components/chat/DashboardPanel";
import OutOfCreditsBanner from "@/components/chat/OutOfCreditsBanner";
import FileViewerProvider from "@/components/files/FileViewerProvider";
import Skeleton from "@/components/ui/Skeleton";
import WorkspaceShellSkeleton, { ChatMessagesSkeleton } from "./WorkspaceShellSkeleton";

function extractErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { data?: unknown } | undefined)?.data as { detail?: string } | undefined;
  return typeof data?.detail === "string" ? data.detail : fallback;
}

function parseWorkspaceRoute(pathname: string): { workspaceId: string | null; chatId: string | null } {
  const match = /^\/workspace\/([^/]+)(?:\/chat\/([^/]+))?/.exec(pathname);
  if (!match) return { workspaceId: null, chatId: null };
  return {
    workspaceId: decodeURIComponent(match[1]),
    chatId: match[2] ? decodeURIComponent(match[2]) : null,
  };
}

function pushWorkspaceUrl(url: string, replace = false) {
  if (typeof window === "undefined") return;
  if (replace) {
    window.history.replaceState(null, "", url);
  } else {
    window.history.pushState(null, "", url);
  }
}

const EMPTY_WORKSPACES: Workspace[] = [];
const EMPTY_CHATS: Chat[] = [];
const EMPTY_DATABASES: DatabaseConnection[] = [];
const EMPTY_MESSAGES: ChatMessage[] = [];

export default function WorkspaceShell() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();

  const { workspaceId, chatId } = parseWorkspaceRoute(pathname);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const {
    data: user,
    isLoading: meLoading,
    isFetching: meFetching,
    isUninitialized: meUninitialized,
  } = useGetMeQuery();
  const authLoading = meLoading || meFetching || meUninitialized;
  const {
    data: workspaces = EMPTY_WORKSPACES,
    isLoading: workspacesLoading,
    isFetching: workspacesFetching,
  } = useGetWorkspacesQuery(undefined, { skip: !user });
  const { data: usage } = useGetUsageQuery(undefined, { skip: !user });
  const outOfCredits = Boolean(usage && (usage.credits_remaining_usd ?? 0) <= 0);

  const [liveInvestigationId, setLiveInvestigationId] = useState<string | null>(null);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const [startingChat, setStartingChat] = useState(false);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const hydratedChatRef = useRef<string | null>(null);
  const prevChatIdRef = useRef<string | null>(chatId);
  const startingChatIdRef = useRef<string | null>(null);
  const [sending, setSending] = useState(false);
  const [requestStartedAt, setRequestStartedAt] = useState<number | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<PendingQuestion | null>(null);
  const [retryingMessageId, setRetryingMessageId] = useState<string | null>(null);
  const retryingMessageRef = useRef<string | null>(null);

  const [activeTab, setActiveTab] = useState<SidebarTab>("chats");
  const [connectDatabase, setConnectDatabase] = useState<{ reconnectTarget: DatabaseConnection | null } | null>(
    () => (searchParams.get("connect") === "database" ? { reconnectTarget: null } : null)
  );
  const [rightSection, setRightSection] = useState<RightSection>(null);

  const dispatch = useAppDispatch();
  const [sendMessage] = useSendMessageMutation();
  const [retryMessage] = useRetryMessageMutation();
  const [cancelInvestigation] = useCancelInvestigationMutation();
  const [createChat] = useCreateChatMutation();

  // Redirect missing, invalid, or deleted workspace IDs to the user's default workspace.
  useEffect(() => {
    if (!user || workspacesLoading || workspaces.length === 0) return;
    if (workspaceId && workspaces.some((w) => w.id === workspaceId)) return;
    const defaultId = getDefaultWorkspaceId(user, workspaces);
    if (defaultId) {
      pushWorkspaceUrl(`/workspace/${encodeURIComponent(defaultId)}`, true);
    }
  }, [workspaceId, user, workspaces, workspacesLoading]);

  // Open connect modal if navigated with ?connect=database while already inside a workspace.
  useEffect(() => {
    if (searchParams.get("connect") === "database" && workspaceId) {
      setConnectDatabase((prev) => prev ?? { reconnectTarget: null });
      pushWorkspaceUrl(`/workspace/${encodeURIComponent(workspaceId)}`, true);
    }
  }, [searchParams, workspaceId]);

  function clearRetry() {
    retryingMessageRef.current = null;
    setRetryingMessageId(null);
  }

  // Reset active thread state when switching to a different chat (except right after handleStartChat creates one).
  useEffect(() => {
    if (prevChatIdRef.current === chatId) return;
    prevChatIdRef.current = chatId;

    if (chatId && startingChatIdRef.current === chatId) {
      startingChatIdRef.current = null;
      return;
    }

    clearRetry();
    setCurrentMessages((prev) => (prev.length === 0 ? prev : EMPTY_MESSAGES));
    hydratedChatRef.current = null;
    setLiveInvestigationId(null);
    setPendingQuestion(null);
    setLimitMessage(null);
    setRequestStartedAt(null);
    setSending(false);
  }, [chatId]);

  const { data: chats = EMPTY_CHATS, isLoading: chatsLoading } = useGetChatsQuery(workspaceId ?? "", {
    skip: !workspaceId,
  });
  const { data: databases = EMPTY_DATABASES } = useGetDatabasesQuery(workspaceId ?? "", { skip: !workspaceId });
  const hasConnectedDatabase = databases.some((d) => d.status === "connected") || databases.length > 0;
  const activeChatTitle = chats.find((c) => c.id === chatId)?.title;

  const {
    data: chatMessages = EMPTY_MESSAGES,
    isLoading: messagesLoading,
    isFetching: messagesFetching,
  } = useGetMessagesQuery(chatId ?? "", { skip: !chatId });

  useEffect(() => {
    if (!chatId) {
      setCurrentMessages((prev) => (prev.length === 0 ? prev : EMPTY_MESSAGES));
      hydratedChatRef.current = null;
      return;
    }
    if (messagesLoading) return;
    if (hydratedChatRef.current === chatId) return;
    setCurrentMessages(chatMessages);
    hydratedChatRef.current = chatId;
  }, [chatId, chatMessages, messagesLoading]);

  const visibleMessages = currentMessages.filter((m) => m.chat_id === chatId);

  const showEmptyComposer =
    !!chatId && !messagesLoading && visibleMessages.length === 0 && !liveInvestigationId && !sending;

  function selectWorkspace(id: string) {
    if (id === workspaceId && !chatId) return;
    clearRetry();
    setLiveInvestigationId(null);
    setPendingQuestion(null);
    setRequestStartedAt(null);
    setSending(false);
    pushWorkspaceUrl(`/workspace/${encodeURIComponent(id)}`);
  }

  function selectChat(id: string | null) {
    if (!workspaceId) return;
    if (id === chatId) return;
    if (id) {
      pushWorkspaceUrl(`/workspace/${encodeURIComponent(workspaceId)}/chat/${encodeURIComponent(id)}`);
    } else {
      pushWorkspaceUrl(`/workspace/${encodeURIComponent(workspaceId)}`);
    }
  }

  async function handleAnswer(answer: string, questionId: string) {
    if (!chatId) return;
    setLimitMessage(null);
    setSending(true);
    try {
      const res = await sendMessage({ chatId, content: answer, answerTo: questionId }).unwrap();
      if (res.answered_question) setPendingQuestion(null);
    } catch (err) {
      setLimitMessage(extractErrorMessage(err, "Couldn't send your answer. Please try again."));
      throw err;
    } finally {
      setSending(false);
    }
  }

  async function handleSend(content: string, fileIds: string[]) {
    if (!chatId || outOfCredits) return;
    if (pendingQuestion && liveInvestigationId) {
      await handleAnswer(content, pendingQuestion.question_id).catch(() => undefined);
      return;
    }
    setLimitMessage(null);
    setSending(true);
    setRequestStartedAt(Date.now());
    const tempId = `pending-${Date.now()}`;
    setCurrentMessages((prev) => [
      ...prev,
      {
        id: tempId,
        chat_id: chatId,
        role: "user",
        content,
        investigation_id: null,
        chart_ids: [],
        report_id: null,
        csv_file_ids: [],
        files_used: fileIds,
        follow_up_questions: [],
        created_at: new Date().toISOString(),
      },
    ]);
    try {
      const res = await sendMessage({ chatId, content, fileIds }).unwrap();
      if (res.answered_question) {
        setCurrentMessages((prev) => prev.filter((m) => m.id !== tempId));
        setLiveInvestigationId(res.investigation_id);
        return;
      }
      const messageId = res.message_id ?? tempId;
      setCurrentMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...m, id: messageId, investigation_id: res.investigation_id } : m
        )
      );
      if (res.limited) {
        setLimitMessage(res.limit_message);
        setRequestStartedAt(null);
        dispatch(api.util.invalidateTags(["Usage"]));
      } else {
        setLiveInvestigationId(res.investigation_id);
      }
    } catch (err) {
      setCurrentMessages((prev) => prev.filter((m) => m.id !== tempId));
      setRequestStartedAt(null);
      throw err;
    } finally {
      setSending(false);
    }
  }

  async function handleRetry(messageId: string, mode: RetryMode) {
    if (!chatId || liveInvestigationId || sending || outOfCredits) return;
    setLimitMessage(null);
    setSending(true);
    setRequestStartedAt(Date.now());
    retryingMessageRef.current = messageId;
    setRetryingMessageId(messageId);
    try {
      const res = await retryMessage({ messageId, mode }).unwrap();
      if (res.limited || !res.investigation_id) {
        setLimitMessage(res.limit_message);
        setRequestStartedAt(null);
        clearRetry();
        if (res.limited) dispatch(api.util.invalidateTags(["Usage"]));
        return;
      }
      setLiveInvestigationId(res.investigation_id);
    } catch (err) {
      setRequestStartedAt(null);
      clearRetry();
      setLimitMessage(extractErrorMessage(err, "Couldn't regenerate this answer. Please try again."));
    } finally {
      setSending(false);
    }
  }

  async function handleStop() {
    if (!liveInvestigationId) return;
    await cancelInvestigation(liveInvestigationId);
  }

  async function handleStartChat(content: string) {
    if (!workspaceId || startingChat || outOfCredits) return;
    setStartingChat(true);
    setSending(true);
    setRequestStartedAt(Date.now());
    setLimitMessage(null);
    const tempId = `pending-${Date.now()}`;
    let chatCreated = false;
    try {
      const chat = await createChat({ workspaceId }).unwrap();
      chatCreated = true;
      startingChatIdRef.current = chat.id;
      hydratedChatRef.current = chat.id;
      setCurrentMessages([
        {
          id: tempId,
          chat_id: chat.id,
          role: "user",
          content,
          investigation_id: null,
          chart_ids: [],
          report_id: null,
          csv_file_ids: [],
          files_used: [],
          follow_up_questions: [],
          created_at: new Date().toISOString(),
        },
      ]);
      pushWorkspaceUrl(`/workspace/${encodeURIComponent(workspaceId)}/chat/${encodeURIComponent(chat.id)}`);
      const res = await sendMessage({ chatId: chat.id, content }).unwrap();
      const messageId = res.message_id ?? tempId;
      setCurrentMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...m, id: messageId, investigation_id: res.investigation_id } : m
        )
      );
      if (res.limited) {
        setLimitMessage(res.limit_message);
        setRequestStartedAt(null);
        dispatch(api.util.invalidateTags(["Usage"]));
      } else {
        setLiveInvestigationId(res.investigation_id);
      }
    } catch (err) {
      if (chatCreated) {
        setCurrentMessages((prev) => prev.filter((m) => m.id !== tempId));
      }
      setRequestStartedAt(null);
      setLimitMessage(
        extractErrorMessage(err, "Couldn't start this chat. Please try again.")
      );
    } finally {
      setStartingChat(false);
      setSending(false);
    }
  }

  async function handleNewChat() {
    if (!workspaceId) return;
    try {
      const chat = await createChat({ workspaceId }).unwrap();
      selectChat(chat.id);
    } catch (err) {
      setLimitMessage(extractErrorMessage(err, "Couldn't start a new chat. Please try again."));
    }
  }

  function handleLiveTerminal() {
    const finishedChatId = chatId;
    setRequestStartedAt(null);
    setPendingQuestion(null);
    if (!finishedChatId || !workspaceId) {
      setLiveInvestigationId(null);
      return;
    }
    const retriedMessageId = retryingMessageRef.current;
    dispatch(api.endpoints.getMessages.initiate(finishedChatId, { forceRefetch: true }))
      .then((result) => {
        const fresh = result.data;
        if (!fresh) return;
        setCurrentMessages((prev) => {
          const freshIds = new Set(fresh.map((m) => m.id));
          const pending = prev.filter((m) => m.id.startsWith("pending-") && !freshIds.has(m.id));
          return [...fresh, ...pending];
        });
        if (retriedMessageId && fresh.some((m) => m.id === retriedMessageId)) {
          setLimitMessage("The answer wasn't regenerated, so your previous answer is still shown.");
        }
      })
      .finally(() => {
        clearRetry();
        setLiveInvestigationId(null);
      });

    dispatch(
      api.util.invalidateTags([
        { type: "Chart", id: `WORKSPACE-${workspaceId}` },
        { type: "Report", id: `WORKSPACE-${workspaceId}` },
        { type: "Dashboard", id: `LIST-${workspaceId}` },
        "Usage",
      ])
    );
  }

  if (!mounted || authLoading) {
    return <WorkspaceShellSkeleton />;
  }

  if (!user) {
    return (
      <div className="flex h-[calc(100vh-57px)] flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft">
          <span className="h-3 w-3 rounded-full bg-accent" />
        </div>
        <p className="text-muted">Sign in to open your workspace.</p>
        <GoogleLoginButton label="Log in" />
      </div>
    );
  }

  return (
    <FileViewerProvider>
      <div className="flex h-[calc(100vh-57px)] bg-bg">
        <ChatSidebar
          workspaceId={workspaceId}
          workspaces={workspaces}
          workspacesLoading={workspacesLoading || (workspacesFetching && workspaces.length === 0)}
          chatId={chatId}
          activeTab={activeTab}
          drawerOpen={true}
          onTabChange={setActiveTab}
          onToggleDrawer={() => {}}
          onSelectWorkspace={selectWorkspace}
          onSelectChat={selectChat}
          onNewChat={handleNewChat}
          onConnectDatabase={(reconnectTarget) =>
            setConnectDatabase({ reconnectTarget: reconnectTarget ?? null })
          }
        />

        <main className="flex flex-1 min-w-0 flex-col overflow-hidden">
          {chatId && (
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-border bg-card/40 px-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                {chatsLoading && !activeChatTitle ? (
                  <Skeleton className="h-4 w-40" />
                ) : (
                  <span className="truncate text-xs font-semibold text-text">
                    {activeChatTitle || "Chat Conversation"}
                  </span>
                )}
              </div>
            </div>
          )}

          {limitMessage && !outOfCredits && (
            <div className="border-b border-border bg-gold/15 px-4 py-2 text-center text-sm text-accent-dark">
              {limitMessage}
            </div>
          )}

          {chatId && (messagesLoading || (messagesFetching && visibleMessages.length === 0)) && visibleMessages.length === 0 ? (
            <ChatMessagesSkeleton />
          ) : chatId && showEmptyComposer ? (
            outOfCredits ? (
              <OutOfCreditsBanner variant="centered" />
            ) : (
              <EmptyChatComposer
                submitting={sending}
                onSubmit={(content) => handleSend(content, [])}
              />
            )
          ) : chatId ? (
            <>
              <MessageList
                chatId={chatId}
                workspaceId={workspaceId}
                messages={visibleMessages}
                liveInvestigationId={liveInvestigationId}
                sending={sending}
                requestStartedAt={requestStartedAt}
                onLiveTerminal={handleLiveTerminal}
                onSend={handleSend}
                onAnswer={handleAnswer}
                onPendingQuestionChange={setPendingQuestion}
                onRetry={handleRetry}
                retryingMessageId={retryingMessageId}
              />
              {outOfCredits && !liveInvestigationId ? (
                <OutOfCreditsBanner variant="bar" />
              ) : (
                <InputBar
                  workspaceId={workspaceId ?? ""}
                  disabled={!chatId}
                  busy={!!liveInvestigationId || sending}
                  onSend={handleSend}
                  onStop={handleStop}
                />
              )}
            </>
          ) : workspaceId ? (
            outOfCredits ? (
              <OutOfCreditsBanner variant="centered" />
            ) : (
              <ChatLanding
                chats={chats}
                submitting={startingChat}
                hasConnectedDatabase={hasConnectedDatabase}
                onStartChat={handleStartChat}
                onSelectChat={selectChat}
                onNewChat={handleNewChat}
                onConnectDatabase={() => setConnectDatabase({ reconnectTarget: null })}
              />
            )
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft">
                <span className="h-3 w-3 rounded-full bg-accent" />
              </div>
              <p className="max-w-xs text-sm text-muted">
                Create a workspace to get started.
              </p>
            </div>
          )}
        </main>

        {workspaceId && connectDatabase && (
          <ConnectDatabaseModal
            workspaceId={workspaceId}
            reconnectTarget={connectDatabase.reconnectTarget}
            onClose={() => setConnectDatabase(null)}
            onConnected={() => {
              setActiveTab("databases");
            }}
          />
        )}

        {workspaceId && rightSection && (
          <DashboardPanel
            workspaceId={workspaceId}
            section={rightSection}
            onSectionChange={setRightSection}
          />
        )}
      </div>
    </FileViewerProvider>
  );
}

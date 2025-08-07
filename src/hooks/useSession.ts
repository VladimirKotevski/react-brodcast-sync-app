import { useEffect, useState, useRef, useMemo } from 'react';
import { useBroadcastChannel } from 'react-broadcast-sync';
import { v4 as uuidv4 } from 'uuid';
import { Counter, Message, User } from '../interfaces/session/Session.type';

type BaseMessage<T extends string, P> = {
  type: T;
  payload: P;
  source: string;
  timestamp: number;
};

export type BroadcastPayload =
  | BaseMessage<'USER_JOINED', User>
  | BaseMessage<'USER_LEFT', { userId: string }>
  | BaseMessage<'USER_TYPING', { userId: string }>
  | BaseMessage<'MESSAGE_SENT', Message>
  | BaseMessage<'MESSAGE_DELETED', { id: string }>
  | BaseMessage<'COUNTER_UPDATED', Counter & { updatedAt: number; updatedBy: string }>
  | BaseMessage<'USER_ACTIVITY', { userId: string; lastActive: number }>;

const CHANNEL_NAME = 'channel';

const useSession = () => {
  const { messages: rawMessages, postMessage } = useBroadcastChannel(CHANNEL_NAME) as unknown as {
    messages: BroadcastPayload[];
    postMessage: (msg: BroadcastPayload) => void;
  };

  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [counter, setCounter] = useState<Counter>({
    value: 0,
    updatedBy: '',
    updatedAt: 0,
  });

  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const lastUpdateRef = useRef<number>(0); // Prevent out-of-date updates
  const sourceId = useMemo(() => `tab-${uuidv4()}`, []);
  const handledMessageIds = useRef<Set<string>>(new Set());
  const announcedUsers = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getOrCreateUserId = () => {
      const key = 'collab-user-id';
      let id = sessionStorage.getItem(key);
      if (!id) {
        id = uuidv4();
        sessionStorage.setItem(key, id);
      }
      return id;
    };

    const getOrCreateUsername = () => {
      const key = 'collab-username';
      let name = sessionStorage.getItem(key);
      if (!name) {
        name = `User-${Math.floor(Math.random() * 1000)}`;
        sessionStorage.setItem(key, name);
      }
      return name;
    };

    setUserId(getOrCreateUserId());
    setUsername(getOrCreateUsername());

    if (!userId || !username) return;

     const user: User = {
      userId,
      username,
      lastActive: Date.now(),
    };

    setUsers(prev => {
      if (prev.find(u => u.userId === user.userId)) return prev;
      return [...prev, user];
    });

    postMessage({ type: 'USER_JOINED', payload: user, source: sourceId, timestamp: Date.now() } as any);


  }, [userId, username]);

  const handleBroadcast = (msg: any) => {
    const actualMsg = msg.type?.type ? msg.type : msg;
    if (actualMsg.source === sourceId) return;

    if (!userId || !username) return;

    switch (actualMsg.type) {
      case 'USER_JOINED': {
        setUsers(prev => {
          const others = prev.filter(u => u.userId !== actualMsg.payload.userId);
          return [...others, actualMsg.payload];
        });

        const newUserId = actualMsg.payload.userId;
        if (!announcedUsers.current.has(newUserId)) {
          announcedUsers.current.add(newUserId);

          if (newUserId !== userId) {
            postMessage({
              type: 'USER_JOINED',
              payload: {
                userId,
                username,
                 isConnected: true,
                lastActive: Date.now(),
              },
              source: sourceId,
              timestamp: Date.now(),
            });
          }
        }
        break;
      }

      case 'USER_LEFT': {
        setUsers(prev =>
          prev.map(user =>
            user.userId === actualMsg.payload.userId
              ? { ...user, isConnected: false }
              : user
          )
        );
        break;
      }

      case 'USER_TYPING': {
        setTypingUsers(prev => {
          const updated = new Set(prev);
          updated.add(actualMsg.payload.userId);
          return updated;
        });

        setTimeout(() => {
          setTypingUsers(prev => {
            const updated = new Set(prev);
            updated.delete(actualMsg.payload.userId);
            return updated;
          });
        }, 2000);
        break;
      }
      case 'MESSAGE_SENT': {
        console.log('sent', actualMsg);
        setMessages(prev => [...prev, actualMsg.payload]);
        break;
      }
      case 'MESSAGE_DELETED': {
        const { id } = actualMsg.payload;
        setMessages(prev => prev.filter(m => m.id !== id));
        break;
      }
      case 'COUNTER_UPDATED': {
        const updatedCounter = actualMsg.payload as Counter;
        if (updatedCounter.updatedAt > lastUpdateRef.current) {
          lastUpdateRef.current = updatedCounter.updatedAt;
          setCounter(updatedCounter);
        }
        break;
      }
      case 'USER_ACTIVITY': {
        const { userId: incomingId, lastActive } = actualMsg.payload;
        setUsers(prev =>
          prev.map(user =>
            user.userId === incomingId
              ? { ...user, lastActive, isConnected: true }
              : user
          )
        );
        break;
      }
    }
  };

  useEffect(() => {
    rawMessages.forEach(msg => {
      const id = `${msg.timestamp}-${msg.source}`;
      if (!handledMessageIds.current.has(id)) {
        handledMessageIds.current.add(id);
        handleBroadcast(msg);
      }
    });
  }, [rawMessages]);

  useEffect(() => {
  if (!userId || !username) return;

  const sendActivity = () => {
    postMessage({
      type: 'USER_ACTIVITY',
      payload: { userId, lastActive: Date.now() },
      source: sourceId,
      timestamp: Date.now(),
    });
  };

  sendActivity();

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      sendActivity();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const interval = setInterval(sendActivity, 15000);

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    clearInterval(interval);
  };
}, [userId, username, sourceId]);


  const sendMessage = (text: string, expiresInMs?: number) => {
    if (!userId || !username) return;
    const msg: Message = {
      id: uuidv4(),
      userId,
      username,
      text,
      timestamp: Date.now(),
      expiresAt: expiresInMs ? Date.now() + expiresInMs : undefined,
    };
    setMessages(prev => [...prev, msg]);
    postMessage({ type: 'MESSAGE_SENT', payload: msg, source: sourceId, timestamp: Date.now() } as any);
  };

  const deleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
    postMessage({
      type: 'MESSAGE_DELETED',
      payload: { id },
      source: sourceId,
      timestamp: Date.now(),
    });
  };

  const updateCounter = (newValue: number) => {
    if (!userId || !username) return;
    const now = Date.now();
    const newCounter: Counter = {
      value: newValue,
      updatedBy: username,
      updatedAt: now,
    };
    lastUpdateRef.current = now;
    setCounter(newCounter);

    postMessage({
      type: 'COUNTER_UPDATED',
      payload: newCounter,
      source: sourceId,
      timestamp: now,
    });
  };

  const markTyping = () => {
    postMessage({ type: 'USER_TYPING', payload: { userId }, source: sourceId, timestamp: Date.now() } as any);
  };

useEffect(() => {
  const pruneMessages = () => {
    setMessages(prev => prev.filter(m => !m.expiresAt || m.expiresAt > Date.now()));
  };

  const updateConnectionStatus = () => {
    const now = Date.now();
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.isConnected && now - user.lastActive > 30000
          ? { ...user, isConnected: false }
          : user
      )
    );
  };

  const interval = setInterval(() => {
    pruneMessages();
    updateConnectionStatus();
  }, 10000);

  return () => clearInterval(interval);
}, []);

  return {
    userId,
    username,
    users,
    messages,
    counter,
    typingUsers,
    sendMessage,
    updateCounter,
    markTyping,
    deleteMessage,
  };
};

export default useSession;
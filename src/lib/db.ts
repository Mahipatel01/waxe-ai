
// This file acts as a simple in-memory database.
// In a real application, you would use a proper database like MongoDB or PostgreSQL.
import { User, Article, Ticket, AgentSuggestion, AuditLog, Config, ConversationEntry } from './mock-data';
import { hashSync } from 'bcryptjs';

let nextUserId = 3;
let nextTicketId = 5;
let nextLogId = 6;
let nextSuggestionId = 1;
let nextConversationId = 3;

// Seed Config
export let config: Config = {
    _id: 'CONFIG-001',
    autoCloseEnabled: true,
    confidenceThreshold: 0.95, // 95%
    slaHours: 24,
};


// Seed Users
export let users: User[] = [
    {
        _id: 'USER-ADMIN-01',
        name: 'Admin User',
        email: 'admin@example.com',
        password_hash: hashSync('password123', 12),
        role: 'admin',
        createdAt: new Date().toISOString(),
    },
    {
        _id: 'USER-AGENT-01',
        name: 'Agent User',
        email: 'agent@example.com',
        password_hash: hashSync('password123', 12),
        role: 'agent',
        createdAt: new Date().toISOString(),
    }
];

export const addUser = (userData: Omit<User, '_id' | 'createdAt'>): User => {
    const newUser: User = {
        _id: `USER-00${nextUserId++}`,
        ...userData,
        createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    return newUser;
};


// Seed KB Articles
export let articles: Article[] = [
    {
        _id: 'KB-001',
        title: 'How to reset your password',
        body: 'To reset your password, go to the login page and click the "Forgot Password" link. You will receive an email with instructions on how to create a new password.',
        tags: ['password', 'account', 'reset'],
        status: 'published',
        updatedAt: '2023-10-27T10:00:00Z',
    },
    {
        _id: 'KB-002',
        title: 'Update payment method',
        body: 'You can update your payment method in the "Billing" section of your account settings. Click on "Add New Card" and follow the prompts.',
        tags: ['billing', 'payment', 'card'],
        status: 'published',
        updatedAt: '2023-10-26T14:20:00Z',
    },
    {
        _id: 'KB-003',
        title: 'Troubleshooting login issues',
        body: 'If you are having trouble logging in, try clearing your browser\'s cache and cookies. You can also try using an incognito or private browsing window.',
        tags: ['login', 'troubleshooting', 'cache'],
        status: 'published',
        updatedAt: '2023-10-25T09:05:00Z',
    }
];

// Seed Tickets
export let tickets: Ticket[] = [
  {
    _id: "TICK-001",
    title: "Cannot login to my account",
    description:
      "I've tried resetting my password multiple times, but I'm still unable to access my account. The error message says 'Invalid Credentials' even with the new password. I need to access my recent invoices urgently.",
    status: "open",
    category: "tech",
    createdBy: "USER-AGENT-01",
    createdAt: "2023-10-28T10:00:00Z",
    updatedAt: "2023-10-28T10:00:00Z",
    customer: {
      name: "John Doe",
      email: "john.doe@example.com",
    },
  },
  {
    _id: "TICK-002",
    title: "Website is loading slowly",
    description:
      "For the past few days, the website has been incredibly slow to load, especially the main dashboard. It's taking over 30 seconds to render the page.",
    status: "triaged",
    category: "tech",
    createdBy: "USER-ADMIN-01",
    createdAt: "2023-10-27T14:30:00Z",
    updatedAt: "2023-10-27T14:30:00Z",
    customer: {
      name: "Jane Smith",
      email: "jane.smith@example.com",
    },
  },
    {
    _id: "TICK-003",
    title: "Invoice is incorrect",
    status: "open",
    category: "billing",
    description: "The invoice for my last purchase has the wrong amount. It should be $50 but it says $500.",
    createdBy: "USER-AGENT-01",
    createdAt: "2023-10-29T11:00:00Z",
    updatedAt: "2023-10-29T11:00:00Z",
    customer: {
      name: "Peter Jones",
      email: "peter.jones@example.com",
    },
  },
  {
    _id: "TICK-004",
    title: "How to reset my password?",
    status: "closed",
    category: "tech",
    description: "I forgot my password and I don't know how to reset it. Can you help?",
    createdBy: "USER-ADMIN-01",
    createdAt: "2023-10-29T12:00:00Z",
    updatedAt: "2023-10-29T12:00:00Z",
    customer: {
        name: "Mary Wilson",
        email: "mary.wilson@example.com"
    },
  },
];

export const addTicket = (ticketData: Omit<Ticket, '_id' | 'createdAt' | 'updatedAt' | 'customer' | 'createdBy'>, user: Omit<User, 'password_hash'>): Ticket => {
    const newTicket: Ticket = {
        _id: `TICK-00${nextTicketId++}`,
        ...ticketData,
        createdBy: user._id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        customer: {
            name: user.name,
            email: user.email,
        }
    };
    tickets.unshift(newTicket);
    return newTicket;
};

// Seed Suggestions
export let agentSuggestions: AgentSuggestion[] = [];

export const addAgentSuggestion = (suggestionData: Omit<AgentSuggestion, '_id' | 'createdAt'>): AgentSuggestion => {
    const newSuggestion: AgentSuggestion = {
        _id: `SUG-00${nextSuggestionId++}`,
        ...suggestionData,
        createdAt: new Date().toISOString(),
    };
    agentSuggestions.push(newSuggestion);
    return newSuggestion;
};


export let auditLogs: AuditLog[] = [
    {
        _id: 'LOG-001',
        ticketId: 'TICK-001',
        traceId: 'trace-abc-123',
        actor: 'agent',
        action: 'REPLY_SENT',
        meta: { agentId: 'agent@example.com' },
        timestamp: '2023-10-27T10:00:00Z'
    },
    {
        _id: 'LOG-002',
        ticketId: 'TICK-001',
        traceId: 'trace-abc-123',
        actor: 'system',
        action: 'DRAFT_GENERATED',
        meta: { confidence: 0.92 },
        timestamp: '2023-10-27T09:55:10Z'
    },
    {
        _id: 'LOG-003',
        ticketId: 'TICK-001',
        traceId: 'trace-abc-123',
        actor: 'system',
        action: 'KB_RETRIEVED',
        meta: { articleIds: ['KB-001', 'KB-003'] },
        timestamp: '2023-10-27T09:55:05Z'
    },
    {
        _id: 'LOG-004',
        ticketId: 'TICK-001',
        traceId: 'trace-abc-123',
        actor: 'system',
        action: 'AGENT_CLASSIFIED',
        meta: { category: 'tech' },
        timestamp: '203-10-27T09:55:00Z'
    },
    {
        _id: 'LOG-005',
        ticketId: 'TICK-001',
        traceId: 'trace-abc-123',
        actor: 'user',
        action: 'TICKET_CREATED',
        meta: { userId: 'user@example.com' },
        timestamp: '2023-10-27T09:45:00Z'
    }
];

export const addAuditLog = (logData: Omit<AuditLog, '_id' | 'timestamp'>) => {
    const newLog: AuditLog = {
        _id: `LOG-00${nextLogId++}`,
        timestamp: new Date().toISOString(),
        ...logData,
    };
    auditLogs.unshift(newLog);
    return newLog;
};

export let conversation: ConversationEntry[] = [
    {
      _id: `CONV-001`,
      ticketId: 'TICK-001',
      type: 'user',
      author: 'John Doe',
      timestamp: '2023-10-28T10:00:00Z',
      content:
        "I've tried resetting my password multiple times, but I'm still unable to access my account. The error message says 'Invalid Credentials' even with the new password. I need to access my recent invoices urgently.",
    },
    {
      _id: `CONV-002`,
      ticketId: 'TICK-001',
      type: 'agent',
      author: 'AI Assistant',
      timestamp: '2023-10-28T10:05:00Z',
      content:
        "I'm sorry to hear you're having trouble. I've found a knowledge base article that might help. Please see 'How to reset your password' (KB-001) for detailed instructions.",
    },
  ];

export const addConversationEntry = (entry: Omit<ConversationEntry, '_id' | 'timestamp'>) => {
    const newEntry: ConversationEntry = {
        _id: `CONV-00${nextConversationId++}`,
        timestamp: new Date().toISOString(),
        ...entry,
    };
    conversation.push(newEntry);
    return newEntry;
}

// ... other data seeds can go here ...


// Data Models based on the project brief

export type User = {
    _id: string;
    name: string;
    email: string;
    password_hash: string;
    role: 'admin' | 'agent' | 'user';
    createdAt: string;
};

export type Article = {
    _id: string;
    title: string;
    body: string;
    tags: string[];
    status: 'draft' | 'published';
    updatedAt: string;
};

export type Ticket = {
    _id: string;
    title: string;
    description: string;
    attachmentUrl?: string;
    category: 'billing' | 'tech' | 'shipping' | 'other';
    status: 'open' | 'triaged' | 'waiting_human' | 'resolved' | 'closed';
    createdBy: string; // User ID
    assignee?: string; // User ID
    agentSuggestionId?: string;
    createdAt: string;
    updatedAt: string;
    // For display purposes, we'll keep customer info denormalized for now
    customer: {
        name: string;
        email: string;
    };
};

export type AgentSuggestion = {
    _id: string;
    ticketId: string;
    traceId: string;
    predictedCategory: 'billing' | 'tech' | 'shipping' | 'other';
    confidence: number;
    articleIds: string[];
    draftReply: string;
    autoClosed: boolean;
    createdAt: string;
};

export type AuditLog = {
    _id: string;
    ticketId: string;
    traceId: string;
    actor: 'system' | 'agent' | 'user';
    action: string; // e.g., TICKET_CREATED, AGENT_CLASSIFIED, TICKET_CLOSED_BY_AI etc.
    meta: Record<string, any>;
    timestamp: string;
};

export type Config = {
    _id: string;
    autoCloseEnabled: boolean;
    confidenceThreshold: number;
    slaHours: number;
};

export type ConversationEntry = {
    _id: string;
    ticketId: string;
    type: "user" | "agent";
    author: string;
    timestamp: string;
    content: string;
    attachmentUrl?: string;
};


// Mock Data is now primarily in the db.ts file. 
// This file is now only for type definitions.
export {};

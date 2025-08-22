/**
 * @fileOverview An AI agent that generates draft responses to support tickets using a structured, multi-step workflow.
 *
 * - getAgentAISuggestedResponse - A function that returns a draft response given a ticket.
 * - GetAgentAISuggestedResponseInput - The input type for the getAgentAISuggestedResponse function.
 * - GetAgentAISuggestedResponseOutput - The return type for the getAgentAISuggestedResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { articles, config } from '@/lib/db';

// #################################################################
// ## INPUT / OUTPUT SCHEMAS
// #################################################################

export const GetAgentAISuggestedResponseInputSchema = z.object({
  ticketTitle: z.string().describe('The title of the support ticket.'),
  ticketDescription: z.string().describe('The description of the support ticket.'),
  conversationHistory: z.string().optional().describe('The conversation history of the support ticket.'),
});
export type GetAgentAISuggestedResponseInput = z.infer<typeof GetAgentAISuggestedResponseInputSchema>;

const ClassifyTicketOutputSchema = z.object({
    predictedCategory: z.enum(['billing', 'tech', 'shipping', 'other']).describe('The classified category of the support ticket.'),
    confidence: z.number().min(0).max(1).describe('The confidence score (0.0-1.0) in the classification.'),
});
type ClassifyTicketOutput = z.infer<typeof ClassifyTicketOutputSchema>;

const DraftReplyOutputSchema = z.object({
    draftReply: z.string().describe('A draft response to the support ticket.'),
    citations: z.array(z.string()).describe('A list of article IDs used as sources for the draft reply.'),
});

export const GetAgentAISuggestedResponseOutputSchema = z.object({
  draftResponse: z.string().describe('A draft response to the support ticket.'),
  category: ClassifyTicketOutputSchema.shape.predictedCategory,
  confidence: z.number().min(0).max(1).describe('The confidence score (0.0-1.0) in the draft response.'),
  autoClose: z.boolean().describe('Whether the ticket can be automatically closed based on the confidence.'),
  citations: z.array(z.string()).optional(),
});
export type GetAgentAISuggestedResponseOutput = z.infer<typeof GetAgentAISuggestedResponseOutputSchema>;


// #################################################################
// ## TOOLS
// #################################################################

const retrieveKnowledgeBase = ai.defineTool(
    {
      name: 'retrieveKnowledgeBase',
      description: 'Searches the knowledge base for relevant articles to help answer a user query. Only searches published articles.',
      inputSchema: z.object({
        query: z.string().describe('The search query to find relevant articles.'),
        category: z.string().optional().describe('An optional category to filter the search by.'),
      }),
      outputSchema: z.array(z.object({
          id: z.string(),
          title: z.string(),
          content: z.string(),
      })),
    },
    async (input) => {
      console.log(`Searching KB for: ${input.query} in category: ${input.category}`);
      const lowerCaseQuery = input.query.toLowerCase();
      
      const publishedArticles = articles.filter(a => a.status === 'published');

      return publishedArticles.filter(
        (article) =>
          (article.title.toLowerCase().includes(lowerCaseQuery) ||
          article.body.toLowerCase().includes(lowerCaseQuery)) &&
          (!input.category || article.tags.some(t => t.toLowerCase() === input.category))
      ).map(a => ({ id: a._id, title: a.title, content: a.body })).slice(0, 3); // Return top 3
    }
);


// #################################################################
// ## PROMPTS / STEPS
// #################################################################

const classificationPrompt = ai.definePrompt({
    name: 'classifyTicketPrompt',
    input: { schema: GetAgentAISuggestedResponseInputSchema.pick({ ticketTitle: true, ticketDescription: true }) },
    output: { schema: ClassifyTicketOutputSchema },
    system: `You are a ticket classification agent. Your job is to classify a ticket and provide a confidence score.
    
    Follow these rules for classification:
    - If the ticket mentions "refund", "invoice", "payment", or "charge", classify it as 'billing'.
    - If the ticket mentions "error", "bug", "stack trace", "slow", or "login", classify it as 'tech'.
    - If the ticket mentions "delivery", "shipment", "shipped", or "tracking", classify it as 'shipping'.
    - Otherwise, classify it as 'other'.
    
    Follow these rules for confidence score:
    - If you matched one of the keywords, the confidence is 0.9.
    - If you matched multiple keywords, the confidence is 0.95.
    - If you classified as 'other', the confidence is 0.4.
    `,
    prompt: `
        Ticket Title: {{{ticketTitle}}}
        Ticket Description: {{{ticketDescription}}}
    `,
});

const responderPrompt = ai.definePrompt({
  name: 'ticketResponderPrompt',
  input: {
    schema: GetAgentAISuggestedResponseInputSchema.extend({ 
      category: ClassifyTicketOutputSchema.shape.predictedCategory,
      kbArticles: z.array(z.object({ id: z.string(), title: z.string(), content: z.string() })).optional(),
    }),
  },
  output: {schema: DraftReplyOutputSchema},
  system: `You are an AI assistant for SwiftBoard. Your goal is to help support agents resolve user tickets efficiently by drafting a templated reply based on retrieved knowledge base articles.

  - Your response MUST be polite, professional, and concise.
  - If you use information from a knowledge base article, you MUST cite it by its ID at the end of your response, like this: (Source: KB-001).
  - You MUST include the article IDs you used in the 'citations' output field.
  - If no relevant articles are found, state that you couldn't find a specific solution but the ticket has been routed to a human agent.

  **Response Template:**
  "Hello,
  
  Thank you for reaching out. Based on your request, I found the following information that may be helpful:
  
  {{#if kbArticles}}
  {{#each kbArticles}}
  - You can learn more about "{{this.title}}" in our knowledge base. (Source: {{this.id}})
  {{/each}}
  {{else}}
  I was unable to find a specific article to resolve your issue. 
  {{/if}}

  A human agent will review this information and get back to you shortly.
  
  Thank you for your patience."
  `,
  prompt: `
  Here is the ticket information:
  Category: {{{category}}}
  Title: {{{ticketTitle}}}
  Description: {{{ticketDescription}}}

  Here are the relevant knowledge base articles. Use them to construct your answer using the template.
  {{#each kbArticles}}
  Article ID: {{{this.id}}}
  Article Title: {{{this.title}}}
  ---
  {{/each}}
  `,
});

// #################################################################
// ## MAIN AGENTIC FLOW
// #################################################################

export async function getAgentAISuggestedResponse(input: GetAgentAISuggestedResponseInput, traceId: string): Promise<GetAgentAISuggestedResponseOutput & { traceId: string }> {
  return ticketResponderFlow({ ...input, traceId });
}

const ticketResponderFlow = ai.defineFlow(
  {
    name: 'ticketResponderFlow',
    inputSchema: GetAgentAISuggestedResponseInputSchema.extend({ traceId: z.string() }),
    outputSchema: GetAgentAISuggestedResponseOutputSchema.extend({ traceId: z.string() }),
  },
  async (input) => {
    
    // STEP 1: Plan (Implicitly defined by the sequence of calls below)

    //
    // STEP 2: Classify
    //
    const { output: classification } = await classificationPrompt({
        ticketTitle: input.ticketTitle,
        ticketDescription: input.ticketDescription,
    });
    if (!classification) {
        throw new Error("Flow failed: Step 2 - Could not classify ticket.");
    }
    
    //
    // STEP 3: Retrieve KB
    //
    const kbArticles = await retrieveKnowledgeBase({
      query: `${input.ticketTitle} ${input.ticketDescription}`,
      category: classification.predictedCategory,
    });
    
    //
    // STEP 4: Draft Reply
    //
    const { output: draft } = await responderPrompt({
        ...input,
        category: classification.predictedCategory,
        kbArticles,
    });
     if (!draft) {
        throw new Error("Flow failed: Step 4 - Could not generate draft response.");
    }

    //
    // STEP 5: Decision
    //
    const autoClose = config.autoCloseEnabled && (classification.confidence >= config.confidenceThreshold);
    
    //
    // STEP 6: Combine & Return
    //
    return {
        draftResponse: draft.draftReply,
        citations: draft.citations,
        category: classification.predictedCategory,
        confidence: classification.confidence,
        autoClose,
        traceId: input.traceId,
    };
  }
);

type Dependencies = {
  listConversations(userId: string): Promise<Array<{ id: string }>>;
  createConversation(userId: string, input: { title: string }): Promise<{ id: string }>;
  createMessage(userId: string, conversationId: string, input: { role: "user"; content: string }): Promise<{ id: string }>;
  runHermes(input: { userId: string; conversationId: string; messageId: string }): Promise<unknown>;
};

export async function submitChatMessage(userId: string, rawContent: string, deps: Dependencies) {
  const content = rawContent.trim();
  if (!content || content.length > 8000) throw new Error("Enter a message between 1 and 8,000 characters.");
  const conversation = (await deps.listConversations(userId))[0]
    ?? await deps.createConversation(userId, { title: content.slice(0, 80) });
  const message = await deps.createMessage(userId, conversation.id, { role: "user", content });
  await deps.runHermes({ userId, conversationId: conversation.id, messageId: message.id });
}

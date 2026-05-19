import { AiMockProvider } from "./ai-mock.provider";

describe("AiMockProvider", () => {
  const provider = new AiMockProvider();

  it("rewrites user request into structured text", () => {
    const rewritten = provider.rewriteRequest("帮我取快递");
    expect(rewritten).toContain("结构化需求");
    expect(rewritten).toContain("帮我取快递");
  });

  it("returns empty string for blank input", () => {
    expect(provider.rewriteRequest("   ")).toBe("");
  });
});

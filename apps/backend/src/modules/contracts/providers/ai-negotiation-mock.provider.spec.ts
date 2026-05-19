import { AiNegotiationMockProvider } from "./ai-negotiation-mock.provider";

describe("AiNegotiationMockProvider", () => {
  const provider = new AiNegotiationMockProvider();

  it("returns scenario A when overlap exists", () => {
    const result = provider.classify(100, 90);
    expect(result.scenario).toBe("A");
    expect(result.resultPrice).toBe(95);
  });

  it("returns scenario B when gap within threshold", () => {
    const result = provider.classify(80, 90);
    expect(result.scenario).toBe("B");
    expect(result.resultPrice).toBeNull();
  });

  it("returns scenario C when gap too large", () => {
    const result = provider.classify(60, 100);
    expect(result.scenario).toBe("C");
    expect(result.resultPrice).toBeNull();
  });
});

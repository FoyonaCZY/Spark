import { Injectable } from "@nestjs/common";

@Injectable()
export class AiMockProvider {
  rewriteRequest(raw: string) {
    const body = raw.trim();
    if (!body) return "";
    return `【结构化需求】\n需求描述：${body}\n验收标准：完成后拍照或截图确认\n时效约束：接单后30分钟内响应\n备注：可在拉勾中继续协商细节`;
  }
}

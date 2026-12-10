import { expect, test } from "vitest";
import { GET } from "./route";

test("allows the saved sample state and rejects paths outside the demo archive", async () => {
  const request = new Request("https://demo.example.invalid/api/interview-runtime");
  const response = await GET(request, { params: Promise.resolve({ path: ["api"] }) });
  expect(response.status).toBe(200);
  expect((await response.json()).sessions).toHaveLength(10);
  for (const path of [[".."], ["api", "upload"], ["file", "profile.json"]]) {
    expect((await GET(request, { params: Promise.resolve({ path }) })).status).toBe(404);
  }
});

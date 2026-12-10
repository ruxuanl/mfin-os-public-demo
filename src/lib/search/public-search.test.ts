import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { localClient } from "@/lib/local-store";
import { resultHref } from "./params";
import { queryPublicOpportunities, searchPublicWorkspace } from "./public-search";

const owner = JSON.parse(readFileSync("local-data/profile.json", "utf8")).id;
const fixture = JSON.parse(readFileSync("local-data/db.json", "utf8"));

describe("public workspace search", () => {
  it("backs the page's RPC with keyword matches across the fixtures", async () => {
    const { data, error } = await localClient.rpc("search_my_workspace", { target_query: "海岚" });
    expect(error).toBeNull();
    expect(data).toEqual(expect.arrayContaining([
      expect.objectContaining({ object_type: "opportunity", company: "海岚资本" }),
      expect.objectContaining({ object_type: "gmail_message", source_url: null }),
    ]));
    const mail = data.find((row: { object_type: string }) => row.object_type === "gmail_message");
    expect(resultHref(mail)).toBe(`/inbox?message=${mail.object_id}`);
  });

  it("combines keyword, location and record-type filters", () => {
    const args = { target_query: "海岚 股票", target_types: ["opportunity"], target_location: "香港" };
    expect(searchPublicWorkspace(fixture, owner, args)).toHaveLength(1);
    expect(searchPublicWorkspace(fixture, owner, { ...args, target_location: "北京" })).toEqual([]);
    expect(searchPublicWorkspace(fixture, "another-owner", args)).toEqual([]);
  });

  it("answers structured questions from sample stages and confirmed mail", async () => {
    const args = { target_replied: true, target_company: "海岚", target_track: "internship" };
    const { data, error } = await localClient.rpc("query_my_opportunities", args);
    expect(error).toBeNull();
    expect(data).toEqual([expect.objectContaining({ company: "海岚资本", main_stage: "interview", replied: true })]);
    expect(queryPublicOpportunities(fixture, owner, { ...args, target_replied: false })).toEqual([]);
  });
});

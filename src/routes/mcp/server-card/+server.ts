import type { RequestHandler } from "@sveltejs/kit";
import { serverCard } from "$lib/server/mcp";

export const GET: RequestHandler = () =>
	new Response(JSON.stringify(serverCard(), null, 2) + "\n", {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
			"Access-Control-Allow-Origin": "*"
		}
	});

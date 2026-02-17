import type { APIRoute } from "astro";
import { supabase } from "@src/lib/supabase";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const { name, email, country } = await request.json();

    if (!email || email === "")
      return Response.json({ error: "Missing email" }, { status: 400 });

    const { error } = await supabase.from("forms").insert({
      name,
      email,
      country,
      type: "lead_funnel",
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return Response.json(
        { status: "error", message: error.message },
        { status: 500 },
      );
    }

    return Response.json({ status: "ok" });
  } catch (err) {
    console.error("Lead submit error:", err);
    return Response.json(
      { status: "error", message: "Internal server error" },
      { status: 500 },
    );
  }
};

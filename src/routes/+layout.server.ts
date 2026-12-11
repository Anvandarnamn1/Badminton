import { redirect } from "@sveltejs/kit";
import type { LayoutServerLoad } from "./$types";
import { db } from "../prisma/db";

export const load = (async ({ cookies, url }) => {
	const user_id = cookies.get("user_id");

	const user = user_id
		? await db.orm.public.User.where({ id: user_id }).first()
		: null;
	if (!user && url.pathname != "/login" && url.pathname != "/register") {
		redirect(303, "/login");
	}

	return { username: user?.username };
}) satisfies LayoutServerLoad;
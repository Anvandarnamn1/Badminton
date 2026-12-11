import * as v from "valibot";
import { form, getRequestEvent } from "$app/server";
import { redirect } from "@sveltejs/kit";
import { db } from "../../prisma/db";
import { verifyPassword } from "../../lib/server/password";

export const login = form(
	v.object({
		username: v.string(),
		_password: v.string(),
	}),
	async ({ username, _password }) => {
		const user = await db.orm.public.User.where({ username }).first();

		if (!user || !verifyPassword(_password, user.passwordHash)) {
			return { error: "fel användarnamn eller lösenord" };
		}

		const { cookies } = getRequestEvent();
		cookies.set("user_id", user.id, { path: "/", httpOnly: true });
		redirect(303, "/");
	},
);

export const logout = form(() => {
	const { cookies } = getRequestEvent();
	cookies.delete("user_id", { path: "/" });
	redirect(303, "/login");
});
import { form } from "$app/server";
import { invalid, redirect } from "@sveltejs/kit";
import * as v from "valibot";
import { db } from "../../prisma/db";
import { hashPassword } from "../../lib/server/password";

export const register = form(
	v.object({
		username: v.string(),
		_password: v.pipe(v.string(), v.minLength(8, "minst 8 tecken")),
	}),
	async ({ username, _password }, issue) => {
		const taken = await db.orm.public.User.where({ username }).first();

		if (taken) {
			invalid(issue.username("upptaget"));
		}

		await db.orm.public.User.create({
			username,
			passwordHash: hashPassword(_password),
		});

		redirect(303, "/login");
	},
);
import * as v from "valibot";
import { form, getRequestEvent, query } from "$app/server";
import { db } from "../../prisma/db";

function calculateElo(playerElo: number, opponentElo: number, won: boolean) {
    const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
	const actual = won ? 1 : 0;
	return Math.round(playerElo + 32 * (actual - expected));
}

export const getUsers = query(async () => {
	return await db.orm.public.User.all();
});

export const getMatches = query(async () => {
	return await db.orm.public.Match.all();
});

export const createMatch = form(
	v.object({
		opponentId: v.pipe(v.string(), v.nonEmpty("Välj en motståndare")),
		score: v.pipe(v.string(), v.nonEmpty("Skriv in resultatet")),
		winner: v.picklist(["me", "opponent"]),
	}),
	async ({ opponentId, score, winner }) => {
		const { cookies } = getRequestEvent();
		const myId = cookies.get("user_id");
		if (!myId) return;

		const me = await db.orm.public.User.where({ id: myId }).first();
		const opponent = await db.orm.public.User.where({ id: opponentId }).first();
		if (!me || !opponent) return;

		const iWon = winner === "me";
		const winnerId = iWon ? me.id : opponent.id;

		await db.orm.public.Match.create({
			player1Id: me.id,
			player2Id: opponent.id,
			score,
			winnerId,
		});

		const myNewElo = calculateElo(me.elo, opponent.elo, iWon);
		const oppNewElo = calculateElo(opponent.elo, me.elo, !iWon);

		await db.orm.public.User.where({ id: me.id }).update({ elo: myNewElo });
		await db.orm.public.User.where({ id: opponent.id }).update({ elo: oppNewElo });

		getMatches().refresh();
		getUsers().refresh();
	},
);
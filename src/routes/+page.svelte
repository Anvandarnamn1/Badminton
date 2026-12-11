<script lang="ts">
	import { logout } from "./login/remote";
  import { getUsers, getMatches, createMatch } from "./matches/remote";
	let { data } = $props();
</script>
<p>användarnamn: {data.username}</p>

<form {...logout}>
	<button>Logga ut</button>
</form>

<h2>Lägg till match</h2>

{#await getUsers() then users}
	<form {...createMatch}>
		<label>
			Motståndare:
			<select {...createMatch.fields.opponentId.as("select")}>
				<option value=""> Välj motståndare </option>
				{#each users.filter((u) => u.username !== data.username) as user}
					<option value={user.id}>{user.username}</option>
				{/each}
			</select>
		</label>

		<label>
			Resultat (tex 21-15):
			<input {...createMatch.fields.score.as("text")}/>
		</label>

		<label>
			Vinnare:
			<select {...createMatch.fields.winner.as("select")}>
				<option value="me">Jag vann ({data.username})</option>
				<option value="opponent">Motståndaren vann</option>
			</select>
		</label>

		<button>Spara match</button>
	</form>

	<h2>Topplista (Rating)</h2>
	<ul>
		{#each [...users].sort((a, b) => b.elo - a.elo) as user}
			<li>{user.username}: <strong>{user.elo}</strong></li>
		{/each}
	</ul>

	<h2>Spelade matcher</h2>
	{#await getMatches() then matches}
		<ul>
			{#each matches as match}
				{@const p1 = users.find((u) => u.id === match.player1Id)?.username ?? "Okänd"}
				{@const p2 = users.find((u) => u.id === match.player2Id)?.username ?? "Okänd"}
				{@const winnerName = users.find((u) => u.id === match.winnerId)?.username ?? "Okänd"}
				<li>
					{p1} vs {p2} - Resultat: {match.score} Vinnare: {winnerName}
				</li>
			{/each}
		</ul>
	{/await}
{/await}
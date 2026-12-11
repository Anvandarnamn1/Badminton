<script>
	import { register } from "./remote";
</script>

<form {...register}>
	<input {...register.fields.username.as("text")} />
	{#each register.fields.username.issues() ?? [] as issue}
		<p>{issue.message}</p>
	{/each}

	<input {...register.fields._password.as("password")} />
	{#each register.fields._password.issues() ?? [] as issue}
		<p>{issue.message}</p>
	{/each}
	<button>Skapa konto</button>
</form>

<a href="/login">Logga in</a>
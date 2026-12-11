<script>
  import { login} from "./remote";
</script>

<form {...login}>
  <input {...login.fields.username.as("text")}/>
  <input {...login.fields._password.as("password")}/>

<button>login</button>
</form>

{#if login.result?.error}
	<p>{login.result.error}</p>
{/if}

<a href="/register">Skapa konto</a>
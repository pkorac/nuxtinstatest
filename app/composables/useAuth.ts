import type { User } from "@instantdb/core";

// Reactive User
const user = ref<User | null>(null);

let listener: null | any = null;
const isAuthReady = ref(false);

export const useAuth = () => {
	const config = useRuntimeConfig();
	const { db } = useDB();
	const { $posthog } = useNuxtApp();

	// Setup the listener (only once)
	if (!listener) {
		listener = db.subscribeAuth((auth) => {
			if (auth.error) {
				// error
				// console.log("auth error", auth.error);
			} else if (auth.user) {
				// login
				// console.log("Auth user", auth.user);
				user.value = auth.user;
				if ($posthog && user) {
					const posthog = $posthog();
					posthog.identify(user.value.id, { email: user.value.email });
				}
			} else {
				// logout
				// console.log("Auth logged out");
				user.value = null;
				if ($posthog) {
					const posthog = $posthog();
					posthog.reset();
				}
			}
			isAuthReady.value = true;
		});
	}

	// Wait for auth – middleware/login/user race condition
	async function waitForAuth() {
		return new Promise<void>((resolve) => {
			if (isAuthReady.value) {
				resolve();
			} else {
				watch(isAuthReady, () => {
					if (isAuthReady.value) {
						resolve();
					}
				});
			}
		});
	}

	// Send the code
	async function sendCode(email: string) {
		try {
			await db.auth.sendMagicCode({ email });
			return { error: null };
		} catch (err: any) {
			return { error: err.body?.message as string };
		}
	}

	// Verify and Signin with Code
	async function signInWithCode(email: string, code: string) {
		isAuthReady.value = false;
		try {
			await db.auth.signInWithMagicCode({ email, code });
			const user = await db.getAuth();
			if ($posthog && user) {
				const posthog = $posthog();
				posthog.identify(user.id, { email: user.email });
			}
			return { error: null };
		} catch (err: any) {
			return { error: err.body?.message as string };
		}
	}

	// Logout
	function signOut() {
		console.log("Signing out");

		isAuthReady.value = true;
		db.auth.signOut();
		navigateTo(config.public.loginRoute);

		if ($posthog) {
			const posthog = $posthog();
			posthog.reset();
		}
	}

	return {
		user: readonly(user),
		signOut,
		sendCode,
		signInWithCode,
		waitForAuth,
	};
};

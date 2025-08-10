// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: false },
	ssr: false,
	runtimeConfig: {
		instantAdminKey: process.env.INSTANT_ADMIN_KEY,
		public: {
			instantAppId: process.env.INSTANT_APP_ID,
		},
	},
});

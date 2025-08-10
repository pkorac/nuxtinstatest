import type { InstantCoreDatabase, InstaQLEntity } from "@instantdb/core";
import { init, i, id, tx, lookup } from "@instantdb/core";

import schema, { type AppSchema } from "~/../instant.schema";

// Fix: Provide both required type arguments for InstantCoreDatabase
let db: InstantCoreDatabase<AppSchema, true>;

export const useDB = () => {
	// Initialise DB just once
	function initDB() {
		if (db) return;
		const config = useRuntimeConfig();
		const APP_ID = config.public.instantAppId;
		db = init({ appId: APP_ID as string, schema, devtool: false });
	}
	initDB();

	// Add Record Wrapper
	async function addRecord(table: string, data: any) {
		if (!data || !table) throw new Error("No data or table");
		try {
			// Ensure tx[table] and db are defined and types are correct
			if (!tx[table])
				throw new Error(`Table "${table}" does not exist in schema`);
			const recordId = data.id ?? id();
			if (!tx[table][recordId])
				throw new Error(`Invalid record id for table "${table}"`);
			await db.transact(tx[table][recordId].update(data));
			return { error: null };
		} catch (err: any) {
			return { error: err?.message ?? "Unknown error" };
		}
	}

	// Remove Record Wrapper
	async function removeRecord(table: string, id: string) {
		if (!id || !table) throw new Error("No id or table");
		try {
			if (!tx[table])
				throw new Error(`Table "${table}" does not exist in schema`);
			if (!tx[table][id])
				throw new Error(`Invalid record id for table "${table}"`);
			await db.transact(tx[table][id].delete());
			return { error: null };
		} catch (err: any) {
			return { error: err?.message ?? "Unknown error" };
		}
	}

	return {
		db,
		tx,
		id,
		lookup,
		addRecord,
		removeRecord,
	};
};

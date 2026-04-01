import { createClient } from "@supabase/supabase-js";
import type { User, Score, Charity, Draw, Winner } from "@/types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseKey =
	import.meta.env.VITE_SUPABASE_ANON_KEY ||
	import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
	"";

export const supabase = createClient(supabaseUrl, supabaseKey);

// Auth functions
export async function signUp(email: string, password: string, name: string) {
	const { data, error } = await supabase.auth.signUp({
		email,
		password,
		options: {
			data: { name },
		},
	});
	return { data, error };
}

export async function signIn(email: string, password: string) {
	const { data, error } = await supabase.auth.signInWithPassword({
		email,
		password,
	});
	return { data, error };
}

export async function signOut() {
	const { error } = await supabase.auth.signOut();
	return { error };
}

export async function getCurrentUser() {
	const {
		data: { user },
	} = await supabase.auth.getUser();
	return user;
}

// User functions
export async function getUserProfile(userId: string): Promise<User | null> {
	const { data, error } = await supabase
		.from("users")
		.select("*")
		.eq("id", userId)
		.single();

	if (error) {
		console.error("Error fetching user profile:", error);
		return null;
	}
	return data;
}

export async function updateUserProfile(
	userId: string,
	updates: Partial<User>,
) {
	const { data, error } = await supabase
		.from("users")
		.update(updates)
		.eq("id", userId)
		.select()
		.single();

	return { data, error };
}

// Score functions
export async function getUserScores(userId: string): Promise<Score[]> {
	const { data, error } = await supabase
		.from("scores")
		.select("*")
		.eq("user_id", userId)
		.order("date", { ascending: false })
		.limit(5);

	if (error) {
		console.error("Error fetching scores:", error);
		return [];
	}
	return data || [];
}

export async function addScore(userId: string, score: number, date: string) {
	// Get current scores count
	const { data: existingScores } = await supabase
		.from("scores")
		.select("id")
		.eq("user_id", userId)
		.order("date", { ascending: true });

	// If 5 scores exist, delete the oldest
	if (existingScores && existingScores.length >= 5) {
		const oldestScore = existingScores[0];
		await supabase.from("scores").delete().eq("id", oldestScore.id);
	}

	// Add new score
	const { data, error } = await supabase
		.from("scores")
		.insert([{ user_id: userId, score, date }])
		.select()
		.single();

	return { data, error };
}

export async function updateScore(scoreId: string, updates: Partial<Score>) {
	const { data, error } = await supabase
		.from("scores")
		.update(updates)
		.eq("id", scoreId)
		.select()
		.single();

	return { data, error };
}

export async function deleteScore(scoreId: string) {
	const { error } = await supabase.from("scores").delete().eq("id", scoreId);

	return { error };
}

// Charity functions
export async function getCharities(): Promise<Charity[]> {
	const { data, error } = await supabase
		.from("charities")
		.select("*")
		.order("name");

	if (error) {
		console.error("Error fetching charities:", error);
		return [];
	}
	return data || [];
}

export async function getCharityById(
	charityId: string,
): Promise<Charity | null> {
	const { data, error } = await supabase
		.from("charities")
		.select("*")
		.eq("id", charityId)
		.single();

	if (error) {
		console.error("Error fetching charity:", error);
		return null;
	}
	return data;
}

export async function createCharity(charity: Partial<Charity>) {
	const { data, error } = await supabase
		.from("charities")
		.insert([charity])
		.select()
		.single();

	return { data, error };
}

export async function updateCharity(
	charityId: string,
	updates: Partial<Charity>,
) {
	const { data, error } = await supabase
		.from("charities")
		.update(updates)
		.eq("id", charityId)
		.select()
		.single();

	return { data, error };
}

export async function deleteCharity(charityId: string) {
	const { error } = await supabase
		.from("charities")
		.delete()
		.eq("id", charityId);

	return { error };
}

// Draw functions
export async function getDraws(): Promise<Draw[]> {
	const { data, error } = await supabase
		.from("draws")
		.select("*")
		.order("draw_date", { ascending: false });

	if (error) {
		console.error("Error fetching draws:", error);
		return [];
	}
	return data || [];
}

export async function getCurrentDraw(): Promise<Draw | null> {
	const { data, error } = await supabase
		.from("draws")
		.select("*")
		.eq("status", "scheduled")
		.order("draw_date", { ascending: true })
		.limit(1)
		.single();

	if (error) {
		console.error("Error fetching current draw:", error);
		return null;
	}
	return data;
}

export async function getDrawResults(drawId: string): Promise<Winner[]> {
	const { data, error } = await supabase
		.from("winners")
		.select("*, user:users(name, email)")
		.eq("draw_id", drawId)
		.order("match_count", { ascending: false });

	if (error) {
		console.error("Error fetching draw results:", error);
		return [];
	}
	return data || [];
}

export async function createDraw(draw: Partial<Draw>) {
	const { data, error } = await supabase
		.from("draws")
		.insert([draw])
		.select()
		.single();

	return { data, error };
}

export async function updateDraw(drawId: string, updates: Partial<Draw>) {
	const { data, error } = await supabase
		.from("draws")
		.update(updates)
		.eq("id", drawId)
		.select()
		.single();

	return { data, error };
}

export async function publishDrawResults(drawId: string, numbers: number[]) {
	const { data: drawData, error: drawError } = await supabase
		.from("draws")
		.select("id, total_pool, jackpot_rollover")
		.eq("id", drawId)
		.single();

	if (drawError || !drawData) {
		return { data: null, error: drawError };
	}

	const { data, error } = await supabase
		.from("draws")
		.update({
			numbers,
			status: "published",
			published_at: new Date().toISOString(),
		})
		.eq("id", drawId)
		.select()
		.single();

	if (error) {
		return { data: null, error };
	}

	await supabase.from("winners").delete().eq("draw_id", drawId);

	const { data: subscribers } = await supabase
		.from("users")
		.select("id")
		.eq("subscription_status", "active");

	const participants: Array<{ user_id: string; match_count: number }> = [];
	for (const subscriber of subscribers || []) {
		const { data: scores } = await supabase
			.from("scores")
			.select("score")
			.eq("user_id", subscriber.id)
			.order("date", { ascending: false })
			.limit(5);

		const userNumbers = (scores || []).map((s) => s.score);
		if (userNumbers.length < 5) {
			continue;
		}

		const matchCount = userNumbers.filter((n) =>
			numbers.includes(n),
		).length;
		if (matchCount >= 3) {
			participants.push({
				user_id: subscriber.id,
				match_count: matchCount,
			});
		}
	}

	const totalPool = Number(drawData.total_pool || 0);
	const currentRollover = Number(drawData.jackpot_rollover || 0);
	const tierPools = {
		3: totalPool * 0.25,
		4: totalPool * 0.35,
		5: totalPool * 0.4 + currentRollover,
	};

	const tierWinners = {
		3: participants.filter((p) => p.match_count === 3),
		4: participants.filter((p) => p.match_count === 4),
		5: participants.filter((p) => p.match_count === 5),
	};

	const winnersToInsert: Array<{
		draw_id: string;
		user_id: string;
		match_count: number;
		prize_amount: number;
		status: "pending";
	}> = [];
	([3, 4, 5] as const).forEach((tier) => {
		const winners = tierWinners[tier];
		if (winners.length === 0) {
			return;
		}

		const splitAmount = tierPools[tier] / winners.length;
		winners.forEach((winner) => {
			winnersToInsert.push({
				draw_id: drawId,
				user_id: winner.user_id,
				match_count: winner.match_count,
				prize_amount: Number(splitAmount.toFixed(2)),
				status: "pending",
			});
		});
	});

	if (winnersToInsert.length > 0) {
		await supabase.from("winners").insert(winnersToInsert);
	}

	if (tierWinners[5].length === 0 && tierPools[5] > 0) {
		const { data: nextDraw } = await supabase
			.from("draws")
			.select("id, jackpot_rollover")
			.eq("status", "scheduled")
			.order("draw_date", { ascending: true })
			.limit(1)
			.single();

		if (nextDraw?.id) {
			await supabase
				.from("draws")
				.update({
					jackpot_rollover:
						Number(nextDraw.jackpot_rollover || 0) + tierPools[5],
				})
				.eq("id", nextDraw.id);
		}
	}

	return { data, error };
}

export async function runDrawSimulation(drawId: string): Promise<number[]> {
	const { data: draw } = await supabase
		.from("draws")
		.select("draw_type, draw_date")
		.eq("id", drawId)
		.single();

	const numbers = new Set<number>();

	if (draw?.draw_type === "algorithmic") {
		const seed = new Date(draw.draw_date).getTime() || Date.now();
		let current = seed % 2147483647;

		while (numbers.size < 5) {
			current = (current * 48271) % 2147483647;
			const num = (current % 45) + 1;
			numbers.add(num);
		}

		return Array.from(numbers).sort((a, b) => a - b);
	}

	while (numbers.size < 5) {
		numbers.add(Math.floor(Math.random() * 45) + 1);
	}

	return Array.from(numbers).sort((a, b) => a - b);
}

// Winner functions
export async function getUserWinnings(userId: string): Promise<Winner[]> {
	const { data, error } = await supabase
		.from("winners")
		.select("*, draw:draws(draw_date, numbers)")
		.eq("user_id", userId)
		.order("created_at", { ascending: false });

	if (error) {
		console.error("Error fetching winnings:", error);
		return [];
	}
	return data || [];
}

export async function uploadWinnerProof(winnerId: string, file: File) {
	const user = await getCurrentUser();
	if (!user?.id) {
		return {
			error: new Error("User must be authenticated to upload proof"),
		};
	}

	const fileExt = file.name.split(".").pop();
	const fileName = `${winnerId}-${Date.now()}.${fileExt}`;
	const storagePath = `${user.id}/${fileName}`;

	const { error: uploadError } = await supabase.storage
		.from("winner-proofs")
		.upload(storagePath, file);

	if (uploadError) {
		console.error("Error uploading proof:", uploadError);
		return { error: uploadError };
	}

	const { data, error } = await supabase
		.from("winners")
		.update({ proof_url: storagePath, status: "pending" })
		.eq("id", winnerId)
		.select()
		.single();

	return { data, error };
}

export async function getWinnerProofSignedUrl(
	proofPath: string,
): Promise<string | null> {
	if (!proofPath) {
		return null;
	}

	if (proofPath.startsWith("http://") || proofPath.startsWith("https://")) {
		return proofPath;
	}

	const { data, error } = await supabase.storage
		.from("winner-proofs")
		.createSignedUrl(proofPath, 3600);

	if (error) {
		console.error("Error creating signed URL:", error);
		return null;
	}

	return data.signedUrl;
}

// Admin functions
export async function getAllUsers(): Promise<User[]> {
	const { data, error } = await supabase
		.from("users")
		.select("*")
		.order("created_at", { ascending: false });

	if (error) {
		console.error("Error fetching users:", error);
		return [];
	}
	return data || [];
}

export async function getPendingVerifications(): Promise<Winner[]> {
	const { data, error } = await supabase
		.from("winners")
		.select("*, user:users(name, email), draw:draws(draw_date)")
		.eq("status", "pending")
		.order("created_at", { ascending: false });

	if (error) {
		console.error("Error fetching pending verifications:", error);
		return [];
	}
	return data || [];
}

export async function verifyWinner(winnerId: string, approved: boolean) {
	const { data, error } = await supabase
		.from("winners")
		.update({
			status: approved ? "verified" : "rejected",
			verified_at: new Date().toISOString(),
		})
		.eq("id", winnerId)
		.select()
		.single();

	return { data, error };
}

export async function markPayoutCompleted(winnerId: string) {
	const { data, error } = await supabase
		.from("winners")
		.update({
			status: "paid",
			paid_at: new Date().toISOString(),
		})
		.eq("id", winnerId)
		.select()
		.single();

	return { data, error };
}

// Stats functions
export async function getDashboardStats() {
	const { data: users } = await supabase
		.from("users")
		.select("subscription_status");

	const { data: draws } = await supabase
		.from("draws")
		.select("total_pool, status");

	const { data: winners } = await supabase
		.from("winners")
		.select("status")
		.eq("status", "pending");

	const { data: charities } = await supabase
		.from("charities")
		.select("total_received");

	return {
		totalUsers: users?.length || 0,
		totalSubscribers:
			users?.filter((u) => u.subscription_status === "active").length ||
			0,
		totalPrizePool:
			draws?.reduce((sum, d) => sum + (d.total_pool || 0), 0) || 0,
		totalCharityContributions:
			charities?.reduce((sum, c) => sum + (c.total_received || 0), 0) ||
			0,
		activeDraws: draws?.filter((d) => d.status === "scheduled").length || 0,
		pendingVerifications: winners?.length || 0,
	};
}

// Subscription functions
export async function createSubscription(
	userId: string,
	plan: "monthly" | "yearly",
) {
	const startDate = new Date();
	const endDate = new Date();

	if (plan === "monthly") {
		endDate.setMonth(endDate.getMonth() + 1);
	} else {
		endDate.setFullYear(endDate.getFullYear() + 1);
	}

	const { data, error } = await supabase
		.from("users")
		.update({
			subscription_status: "active",
			subscription_plan: plan,
			subscription_start_date: startDate.toISOString(),
			subscription_end_date: endDate.toISOString(),
		})
		.eq("id", userId)
		.select()
		.single();

	return { data, error };
}

export async function cancelSubscription(userId: string) {
	const { data, error } = await supabase
		.from("users")
		.update({
			subscription_status: "cancelled",
			subscription_end_date: new Date().toISOString(),
		})
		.eq("id", userId)
		.select()
		.single();

	return { data, error };
}

// File upload helper
export async function uploadFile(bucket: string, file: File, path: string) {
	const { data, error } = await supabase.storage
		.from(bucket)
		.upload(path, file);

	if (error) {
		return { error };
	}

	const {
		data: { publicUrl },
	} = supabase.storage.from(bucket).getPublicUrl(data.path);

	return { data: publicUrl, error: null };
}

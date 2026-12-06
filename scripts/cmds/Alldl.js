const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const BRAND = "🪶 Aʀɪʏᴀɴ ➝ 🌷🩶💋";
const API_URL = "https://xsaim8x-xxx-api.onrender.com/api/auto";

const supportedDomains = [
	"facebook.com", "fb.watch",
	"youtube.com", "youtu.be",
	"tiktok.com",
	"instagram.com", "instagr.am",
	"likee.com", "likee.video",
	"capcut.com",
	"spotify.com",
	"terabox.com",
	"twitter.com", "x.com",
	"drive.google.com",
	"soundcloud.com",
	"ndown.app",
	"pinterest.com", "pin.it"
];

function getPlatform(url) {
	const hostname = new URL(url).hostname
		.toLowerCase()
		.replace(/^www\./, "");

	const domain = supportedDomains.find(d =>
		hostname === d || hostname.endsWith("." + d)
	);

	return domain
		? domain.split(".")[0].toUpperCase()
		: "MEDIA";
}

module.exports = {
	config: {
		name: "autodl",
		version: "3.0",
		author: "ARIYAN",
		role: 0,
		countDown: 3,
		shortDescription: "Cute All-in-One Downloader",
		longDescription:
			"Download supported media links with a cute ARIYAN style.",
		category: "utility",
		guide: {
			en:
				"🌷 Just send a supported media link in chat.\n" +
				"🩶 Example: https://youtu.be/xxxxx"
		}
	},

	onStart: async function ({ api, event }) {
		return api.sendMessage(
			"╭───〔 🌷 AUTO DOWNLOADER 〕───╮\n" +
			"│\n" +
			"│ 💗 Send a supported media link!\n" +
			"│ 🎬 YouTube • Facebook • TikTok\n" +
			"│ 📸 Instagram • Pinterest\n" +
			"│ 🎵 Spotify • SoundCloud\n" +
			"│\n" +
			"╰────────────────────╯\n\n" +
			BRAND,
			event.threadID,
			event.messageID
		);
	},

	onChat: async function ({ api, event }) {
		const content = event.body?.trim();

		if (!content || /^auto\b/i.test(content))
			return;

		let parsedURL;

		try {
			parsedURL = new URL(content);
		} catch {
			return;
		}

		if (parsedURL.protocol !== "https:")
			return;

		const domain = parsedURL.hostname
			.toLowerCase()
			.replace(/^www\./, "");

		const isSupported = supportedDomains.some(d =>
			domain === d || domain.endsWith("." + d)
		);

		if (!isSupported)
			return;

		const platform = getPlatform(content);
		const cacheDir = path.join(__dirname, "cache");
		const filePath = path.join(
			cacheDir,
			`ariyan_${Date.now()}.mp4`
		);

		const react = (emoji) => {
			api.setMessageReaction(
				emoji,
				event.messageID,
				() => {},
				true
			);
		};

		try {
			react("⌛");

			const response = await axios.get(API_URL, {
				params: { url: content },
				timeout: 60000
			});

			if (!response.data)
				throw new Error("Empty API response");

			const mediaURL =
				response.data.high_quality ||
				response.data.low_quality;

			const mediaTitle =
				response.data.title || "Unknown Media";

			if (!mediaURL)
				throw new Error("Media not found");

			const mediaResponse = await axios.get(mediaURL, {
				responseType: "arraybuffer",
				timeout: 120000,
				maxContentLength: 25 * 1024 * 1024,
				maxBodyLength: 25 * 1024 * 1024
			});

			await fs.ensureDir(cacheDir);
			await fs.writeFile(filePath, Buffer.from(mediaResponse.data));

			react("✅");

			const infoCard =
				"╭───〔 🌷 " + platform + " 〕───╮\n" +
				"│\n" +
				"│ 🎀 𝐓𝐢𝐭𝐥𝐞: " + mediaTitle + "\n" +
				"│ 💗 𝐒𝐭𝐚𝐭𝐮𝐬: Download Complete\n" +
				"│\n" +
				"╰────────────────────╯\n\n" +
				BRAND;

			return api.sendMessage(
				{
					body: infoCard,
					attachment: fs.createReadStream(filePath)
				},
				event.threadID,
				() => fs.remove(filePath).catch(() => {}),
				event.messageID
			);

		} catch (error) {
			react("❌");

			console.error("[ARIYAN AUTODL]", error.message);

			return api.sendMessage(
				"╭───〔 🥺 DOWNLOAD FAILED 〕───╮\n" +
				"│\n" +
				"│ 💔 Media download করা যায়নি।\n" +
				"│ 🌷 একটু পরে আবার চেষ্টা করো।\n" +
				"│\n" +
				"╰────────────────────╯\n\n" +
				BRAND,
				event.threadID,
				event.messageID
			);
		} finally {
			setTimeout(() => {
				fs.remove(filePath).catch(() => {});
			}, 120000);
		}
	}
};

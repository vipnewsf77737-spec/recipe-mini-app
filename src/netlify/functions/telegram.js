const miniAppUrl = process.env.MINI_APP_URL;

export const handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 200,
      body: "Telegram bot function is running",
    };
  }

  const botToken = process.env.BOT_TOKEN;

  if (!botToken) {
    console.error("BOT_TOKEN is not configured");

    return {
      statusCode: 500,
      body: "BOT_TOKEN is not configured",
    };
  }

  try {
    const update = JSON.parse(event.body || "{}");
    const message = update.message;

    if (!message || !message.chat || !message.chat.id) {
      return {
        statusCode: 200,
        body: "ok",
      };
    }

    const chatId = message.chat.id;
    const text = message.text || "";

    const messageText = text.startsWith("/start")
      ? "Привет! 👋\n\nЗдесь удобно искать рецепты из моего Telegram-канала.\n\nНажми кнопку ниже, чтобы открыть каталог."
      : "Нажми кнопку ниже, чтобы открыть каталог рецептов 👇";

    await sendMessage(botToken, chatId, messageText);

    return {
      statusCode: 200,
      body: "ok",
    };
  } catch (error) {
    console.error("Telegram function error:", error);

    return {
      statusCode: 200,
      body: "ok",
    };
  }
};

async function sendMessage(botToken, chatId, text) {
  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "🍽 Открыть каталог рецептов",
                web_app: {
                  url: miniAppUrl,
                },
              },
            ],
          ],
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Telegram API error:", errorText);
  }
}
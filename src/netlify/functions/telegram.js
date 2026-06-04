const miniAppUrl = process.env.MINI_APP_URL;

exports.handler = async function (event) {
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

    if (text.startsWith("/start")) {
      await sendMessage(botToken, chatId, {
        text:
          "Привет! 👋\n\n" +
          "Здесь удобно искать рецепты из моего Telegram-канала.\n\n" +
          "Нажми кнопку ниже, чтобы открыть каталог.",
      });
    } else {
      await sendMessage(botToken, chatId, {
        text: "Нажми кнопку ниже, чтобы открыть каталог рецептов 👇",
      });
    }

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

async function sendMessage(botToken, chatId, options) {
  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: options.text,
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
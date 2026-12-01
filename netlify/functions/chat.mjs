
export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Не найден GEMINI_API_KEY в Netlify" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message = body.message || body.prompt || body.question;

    if (typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "Введите вопрос" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: "gemini-3.8-flash",
          input:
            "Ты FORCE AI ACCOUNTANT — помощник по бухгалтерии и налогам Казахстана. " +
            "Отвечай на русском или казахском языке, понятно и подробно. " +
            "Не выдумывай законы, ставки и сроки. Если не уверен, предупреди пользователя и посоветуй проверить актуальные официальные нормы. " +
            "Не выдавай ответ за официальную юридическую или налоговую консультацию.\n\n" +
            "Вопрос пользователя: " + message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Ошибка Gemini API" },
        { status: response.status }
      );
    }

    const reply =
      data.output_text ||
      (data.steps || [])
        .filter(step => step.type === "model_output")
        .flatMap(step => step.content || [])
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n");

    return Response.json({
      reply: reply || "Ответ не получен"
    });

  } catch (error) {
    return Response.json(
      { error: "Ошибка сервера" },
      { status: 500 }
    );
  }
};

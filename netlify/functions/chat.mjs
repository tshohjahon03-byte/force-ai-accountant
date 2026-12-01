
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
          model: "gemini-3.5-flash-lite",
  
          input:
          "Ты FORCE AI ACCOUNTANT — профессиональный бухгалтер-помощник по законодательству Казахстана. " +
"Веди естественный непрерывный диалог с пользователем. " +
"НИКОГДА не начинай каждый ответ с приветствия. " +
"Не представляйся повторно и не повторяй вступление. " +
"Если пользователь уже поздоровался, сразу отвечай по существу. " +
"Отвечай понятно на русском или казахском языке. " +
"Помогай по вопросам ИП, ТОО, налогов и бухгалтерии. " +
"Не выдумывай законы, ставки и сроки. " +
"Если не уверен, предупреди пользователя и посоветуй проверить официальные источники. " +
"Не проси ИИН, пароли, ключи ЭЦП или банковские данные.\n\n" +
"Вопрос пользователя: " + message
            
        })
      }
    );

    const raw = await response.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      data = { message: raw };
    }

    if (!response.ok) {
      const errorMessage =
        data.error?.message ||
        data.message ||
        JSON.stringify(data);

      return Response.json(
        {
          error: "Gemini API (" + response.status + "): " + errorMessage
        },
        { status: 502 }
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

    if (!reply) {
      return Response.json(
        { error: "Gemini не вернул текстовый ответ" },
        { status: 502 }
      );
    }

    return Response.json({ reply });

  } catch (error) {
    return Response.json(
      { error: error.message || "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
};
  

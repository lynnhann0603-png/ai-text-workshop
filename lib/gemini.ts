import { GoogleGenerativeAI, SchemaType, type ResponseSchema } from "@google/generative-ai";

const MODEL_ID = "gemini-3.1-pro-preview";

function getClient(apiKey: string) {
  return new GoogleGenerativeAI(apiKey);
}

export async function callGeminiStructured<T>(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  responseSchema: Record<string, unknown>
): Promise<T> {
  const client = getClient(apiKey);

  const model = client.getGenerativeModel({
    model: MODEL_ID,
    systemInstruction: systemPrompt,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: convertSchema(responseSchema) as ResponseSchema,
      temperature: 0.7,
      maxOutputTokens: 65536,
    },
  });

  const result = await model.generateContent(userPrompt);
  const text = result.response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Failed to parse Gemini response as JSON: ${text.substring(0, 200)}`);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function convertSchema(schema: Record<string, unknown>): any {
  if (schema.type === "object") {
    const result: Record<string, unknown> = {
      type: SchemaType.OBJECT,
    };
    if (schema.properties) {
      const props: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(schema.properties as Record<string, unknown>)) {
        props[key] = convertSchema(value as Record<string, unknown>);
      }
      result.properties = props;
    }
    if (schema.required) result.required = schema.required;
    if (schema.description) result.description = schema.description;
    return result;
  } else if (schema.type === "array") {
    const result: Record<string, unknown> = {
      type: SchemaType.ARRAY,
    };
    if (schema.items) {
      result.items = convertSchema(schema.items as Record<string, unknown>);
    }
    if (schema.description) result.description = schema.description;
    return result;
  } else if (schema.type === "string") {
    return {
      type: SchemaType.STRING,
      ...(schema.description ? { description: schema.description } : {}),
    };
  } else if (schema.type === "number") {
    return {
      type: SchemaType.NUMBER,
      ...(schema.description ? { description: schema.description } : {}),
    };
  }
  return schema;
}

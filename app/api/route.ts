import { NextResponse } from "next/server";
import OpenAI from "openai";

// Define the structure of the incoming request
interface PenguinModEditorInput {
  userInput: string;
  blockConfiguration: string;
}

interface PenguinModEditorOutput {
  success: boolean;
  message: string;
  generatedBlockId: string;
}

// Initialize OpenAI client with API key from environment variable
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to call OpenAI API for generating block configuration
async function generateBlock(data: PenguinModEditorInput): Promise<string> {
  console.log("Generating block configuration with data:", JSON.stringify(data));

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Confirming that this is the intended model
      messages: [
        {
          role: "user",
          content: `Create a block configuration based on the following inputs:
          
          User Input: ${data.userInput}
          Block Configuration: ${data.blockConfiguration}
          
          Please ensure the response is a valid block ID and configuration details.`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "generate_block_configuration",
            description: "Generate block configuration for Penguin Mod",
            parameters: {
              type: "object",
              properties: {
                blockId: {
                  type: "string",
                  description: "The ID of the generated block",
                },
                configurationDetails: {
                  type: "string",
                  description: "Details about the block configuration",
                },
              },
              required: ["blockId", "configurationDetails"],
            },
          },
        },
      ],
      tool_choice: "auto",
    });

    console.log("OpenAI API response:", JSON.stringify(response));

    const toolCalls = response.choices[0].message.tool_calls;
    if (toolCalls && toolCalls[0].function.name === "generate_block_configuration") {
      const blockDetails = JSON.parse(toolCalls[0].function.arguments);
      console.log("Parsed block details:", JSON.stringify(blockDetails));
      return JSON.stringify(blockDetails);
    }

    throw new Error("Unexpected response from OpenAI");
  } catch (error) {
    console.error("Error in generateBlock:", error);
    throw error;
  }
}

export async function POST(req: Request) {
  console.log("Received POST request");

  try {
    // Parse the incoming JSON request
    const data: PenguinModEditorInput = await req.json();
    console.log("Parsed request data:", JSON.stringify(data));

    // Validate that required fields are present
    if (!data.userInput || !data.blockConfiguration) {
      console.error("Validation failed: Missing required fields");
      return NextResponse.json(
        {
          error: "Missing required fields: userInput and blockConfiguration are required.",
        },
        { status: 400 }
      );
    }

    // Call OpenAI API to generate block configuration
    const generatedBlock = await generateBlock(data);

    console.log("Block configuration generated successfully");

    // Parse the generated response into a proper output format
    const responseOutput: PenguinModEditorOutput = {
      success: true,
      message: "Block configuration created successfully.",
      generatedBlockId: JSON.parse(generatedBlock).blockId,
    };

    // Return the response
    return NextResponse.json(responseOutput, { status: 200 });
  } catch (error) {
    console.error("Error in POST handler:", error);
    // Handle any unexpected errors
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate block configuration.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
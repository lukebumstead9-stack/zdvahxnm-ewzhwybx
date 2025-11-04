'use client';
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface PenguinModEditorInput {
  userInput: string;
  blockConfiguration: string;
}

interface PenguinModEditorOutput {
  success: boolean;
  message: string;
  generatedBlockId: string;
}

const PenguinModEditor: React.FC = () => {
  const [userInput, setUserInput] = useState<string>("");
  const [blockConfiguration, setBlockConfiguration] = useState<string>("");
  const [response, setResponse] = useState<PenguinModEditorOutput | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // API call to the backend
    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userInput, blockConfiguration }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error occurred during API call.");
      }

      const data: PenguinModEditorOutput = await response.json();
      setResponse(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto mt-10 p-5">
      <CardHeader>
        <CardTitle>Penguin Mod Editor</CardTitle>
        <CardDescription>A web-based editor for managing blocks in Penguin Mod.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="userInput">User Input</Label>
            <Input
              id="userInput"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="blockConfiguration">Block Configuration</Label>
            <Input
              id="blockConfiguration"
              value={blockConfiguration}
              onChange={(e) => setBlockConfiguration(e.target.value)}
              required
            />
          </div>
          <Button type="submit" disabled={loading}>{loading ? "Loading..." : "Submit"}</Button>
        </form>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {response && response.success && (
          <p className="text-green-500 mt-2">{response.message}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default PenguinModEditor;
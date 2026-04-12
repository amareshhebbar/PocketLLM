import { Picker } from "@react-native-picker/picker";
import * as FileSystem from "expo-file-system/legacy";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLlmInference } from "react-native-llm-mediapipe";
import { AIModel } from "../config/models";

function ActiveChatEngine({ nativePath }: { nativePath: string }) {
  const [messages, setMessages] = useState<{ id: string; text: string; sender: "user" | "ai" }[]>([]);
  const [inputText, setInputText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isBooting, setIsBooting] = useState(true);

  const inferenceConfig = useMemo(() => {
    console.log(`[ActiveChatEngine] Locking in config for path: ${nativePath}`);
    return {
      modelPath: nativePath,
      storageType: "file" as const,
    };
  }, [nativePath]);

  const { generateResponse } = useLlmInference(inferenceConfig);

  useEffect(() => {
    setIsBooting(true);
    const timer = setTimeout(() => {
      setIsBooting(false);
      console.log("[ActiveChatEngine] 🟢 Boot complete. Engine fully loaded.");
    }, 6000); 
    return () => clearTimeout(timer);
  }, [nativePath]);

  const sendMessage = async () => {
    if (!inputText.trim() || isGenerating || isBooting) return;

    const userText = inputText;
    const userMsgId = Date.now().toString();
    const aiMsgId = (Date.now() + 1).toString();

    setMessages((prev) => [
      ...prev, 
      { id: userMsgId, text: userText, sender: "user" },
      { id: aiMsgId, text: "🤔 Thinking...", sender: "ai" }
    ]);
    
    setInputText("");
    setIsGenerating(true);

    try {
      const startTime = Date.now();
      
      const promptToSend = `${userText}\n\n[System Instruction: You are a friendly, conversational AI. Rule 1: If the user is just chatting casually or making small talk, reply like a friend in 2 to 3 short sentences. Rule 2: If the user asks a specific question, asks for advice, or needs something explained, ignore Rule 1 and provide a detailed, well-structured, and complete answer.]`;
      
      let streamedText = "";

      const finalResponse = await generateResponse(
        promptToSend, 
        (partialText: string) => {
          streamedText += partialText;

          setMessages((prev) => prev.map(msg => 
            msg.id === aiMsgId ? { ...msg, text: streamedText } : msg
          ));
        }
      );

      const duration = Date.now() - startTime;
      console.log(`[ActiveChatEngine] ✅ Stream Complete in ${duration}ms.`);

      if (finalResponse) {
        setMessages((prev) => prev.map(msg => 
          msg.id === aiMsgId ? { ...msg, text: finalResponse.trim() } : msg
        ));
      }

    } catch (e: any) {
      console.error("[ActiveChatEngine] ❌ NATIVE ERROR:", e);
      setMessages((prev) => prev.map(msg => 
        msg.id === aiMsgId ? { ...msg, text: `Error: ${e?.message || "Unknown"}` } : msg
      ));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatList}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.sender === "user" ? styles.userBubble : styles.aiBubble]}>
            <Text style={item.sender === "user" ? styles.userText : styles.aiText}>{item.text}</Text>
          </View>
        )}
      />

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder={isBooting ? "Loading AI into memory..." : "Type your message..."}
          editable={!isGenerating && !isBooting}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (isGenerating || isBooting) && styles.disabledBtn]}
          onPress={sendMessage}
          disabled={isGenerating || isBooting}
        >
          {isGenerating ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendText}>Send</Text>}
        </TouchableOpacity>
      </View>
    </>
  );
}
type Props = {
  downloadedModels: AIModel[];
  onBack: () => void;
};

export default function ChatScreen({ downloadedModels, onBack }: Props) {
  const [activeModelId, setActiveModelId] = useState<string>(
    downloadedModels[0]?.id,
  );
  const [fileStatus, setFileStatus] = useState<"checking" | "ready" | "error">(
    "checking",
  );
  const [fileErrorMsg, setFileErrorMsg] = useState<string>("");

  const activeModel = downloadedModels.find((m) => m.id === activeModelId);
  const docDir = FileSystem.documentDirectory || "";

  const paths = useMemo(() => {
    if (!activeModel) return { expoUri: "", nativePath: "" };
    const expoUri = `${docDir}${activeModel.filename}`;
    let nativePath = expoUri;
    if (nativePath.startsWith("file://")) {
      nativePath = nativePath.replace("file://", "");
    }
    return { expoUri, nativePath };
  }, [activeModel, docDir]);

  useEffect(() => {
    let isMounted = true;

    const verifyFileSafety = async () => {
      setFileStatus("checking");
      try {
        if (!paths.expoUri) throw new Error("Path is empty.");

        const info = await FileSystem.getInfoAsync(paths.expoUri);
        if (!info.exists) throw new Error("File missing from disk.");
        if (info.isDirectory) throw new Error("Path is a directory.");
        if (info.size < 10000000)
          throw new Error(
            `File is too small (${info.size} bytes). Corrupted download.`,
          );

        if (isMounted) setFileStatus("ready");
      } catch (error: any) {
        if (isMounted) {
          setFileStatus("error");
          setFileErrorMsg(error.message);
        }
      }
    };

    verifyFileSafety();
    return () => {
      isMounted = false;
    };
  }, [paths.expoUri]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={activeModelId}
            onValueChange={(val) => {
              setFileStatus("checking"); 
              setActiveModelId(val);
            }}
            style={styles.picker}
          >
            {downloadedModels.map((model) => (
              <Picker.Item key={model.id} label={model.name} value={model.id} />
            ))}
          </Picker>
        </View>
      </View>

      {fileStatus === "checking" ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.statusText}>Verifying AI Model...</Text>
        </View>
      ) : fileStatus === "error" ? (
        <View style={styles.centerContainer}>
          <View style={styles.errorBanner}>
            <Text style={styles.errorTitle}>Model Error</Text>
            <Text style={styles.errorText}>{fileErrorMsg}</Text>
            <Text style={styles.errorText}>
              Please go back and re-download.
            </Text>
          </View>
        </View>
      ) : (
        <ActiveChatEngine nativePath={paths.nativePath} />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    paddingTop: Platform.OS === "ios" ? 50 : 40,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  backBtn: { padding: 10 },
  backText: { color: "#007bff", fontWeight: "bold" },
  pickerContainer: { flex: 1, height: 50, justifyContent: "center" },
  picker: { width: "100%" },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  statusText: { marginTop: 10, fontSize: 16, color: "#555" },
  errorBanner: {
    backgroundColor: "#f8d7da",
    padding: 20,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  errorTitle: {
    color: "#721c24",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 10,
  },
  errorText: {
    color: "#721c24",
    fontSize: 14,
    marginBottom: 5,
    textAlign: "center",
  },
  chatList: { padding: 15, flexGrow: 1, justifyContent: "flex-end" },
  bubble: { maxWidth: "85%", padding: 12, borderRadius: 18, marginBottom: 10 },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#007bff",
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderBottomLeftRadius: 2,
    elevation: 1,
  },
  userText: { color: "#fff", fontSize: 16 },
  aiText: { color: "#111", fontSize: 16 },
  inputArea: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f2f5",
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    height: 45,
  },
  sendBtn: {
    backgroundColor: "#007bff",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    marginLeft: 10,
  },
  disabledBtn: { backgroundColor: "#ccc" },
  sendText: { color: "#fff", fontWeight: "bold" },
});

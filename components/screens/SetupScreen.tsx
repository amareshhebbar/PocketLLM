import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

import * as Device from 'expo-device';
import { AVAILABLE_MODELS, AIModel } from '../config/models';

type Props = {
  onProceedToChat: (downloaded: AIModel[]) => void;
};

export default function SetupScreen({ onProceedToChat }: Props) {
  const [deviceRam, setDeviceRam] = useState(0);
  const [downloadedModels, setDownloadedModels] = useState<AIModel[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    checkSystem();
  }, []);

  const checkSystem = async () => {
    setDeviceRam(8); 

    const downloaded: AIModel[] = [];
    for (const model of AVAILABLE_MODELS) {
        const docDir = FileSystem.documentDirectory || '';
const destination = `${docDir}${model.filename}`;
      const fileInfo = await FileSystem.getInfoAsync(`${FileSystem.documentDirectory}${model.filename}`);
      if (fileInfo.exists) {
        downloaded.push(model);
      }
    }
    setDownloadedModels(downloaded);
  };

  const handleDownload = async (model: AIModel) => {
    if (downloadingId) return;
    setDownloadingId(model.id);
    setProgress(0);
const docDir = FileSystem.documentDirectory || '';
const destination = `${docDir}${model.filename}`;
    try {
      const downloadResumable = FileSystem.createDownloadResumable(
        model.url,
        destination,
        {},
        (downloadProgress) => {
          const percent = (downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100;
          setProgress(Math.round(percent));
        }
      );

      const result = await downloadResumable.downloadAsync();
      
      if (result && result.status === 200) {
        setDownloadedModels((prev) => [...prev, model]);
      }
    } catch (e) {
      console.error("Download failed:", e);
      alert("Failed to download model.");
    } finally {
      setDownloadingId(null);
      setProgress(0);
    }
  };

  const isDownloaded = (id: string) => downloadedModels.some(m => m.id === id);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Model Manager</Text>
      <Text style={styles.subtitle}>Select models to download for offline use.</Text>

      <FlatList
        data={AVAILABLE_MODELS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.modelCard}>
            <View style={styles.modelInfo}>
              <Text style={styles.modelName}>{item.name}</Text>
              <Text style={styles.modelDetails}>Size: {item.size} | RAM Req: {item.requiredRamGB}GB</Text>
            </View>
            
            {isDownloaded(item.id) ? (
              <View style={styles.badge}><Text style={styles.badgeText}>Downloaded</Text></View>
            ) : downloadingId === item.id ? (
              <Text style={styles.progressText}>{progress}%</Text>
            ) : (
              <TouchableOpacity style={styles.downloadBtn} onPress={() => handleDownload(item)}>
                <Text style={styles.btnText}>Download</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <TouchableOpacity 
        style={[styles.proceedBtn, downloadedModels.length === 0 && styles.disabledBtn]} 
        disabled={downloadedModels.length === 0}
        onPress={() => onProceedToChat(downloadedModels)}
      >
        <Text style={styles.proceedText}>
          {downloadedModels.length > 0 ? `Chat with Models (${downloadedModels.length})` : 'Download a model to continue'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#111', marginTop: 40 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 20 },
  modelCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  modelInfo: { flex: 1 },
  modelName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  modelDetails: { fontSize: 12, color: '#888', marginTop: 4 },
  downloadBtn: { backgroundColor: '#007bff', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  badge: { backgroundColor: '#28a745', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  badgeText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  progressText: { fontWeight: 'bold', color: '#007bff', paddingHorizontal: 15 },
  proceedBtn: { backgroundColor: '#111', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  disabledBtn: { backgroundColor: '#aaa' },
  proceedText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
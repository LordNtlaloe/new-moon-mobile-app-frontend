// @/app/(admin)/sessions/create-livestream.tsx
import useUser from '@/context/user-context/hook';
import { randomId } from '@/modules/helpers/random-id';
import { appTheme } from '@/theme';
import { useI18n, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreateLivestreamScreen() {
    const client = useStreamVideoClient();
    const { currentUser } = useUser();
    const { t } = useI18n();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [streamId, setStreamId] = useState(randomId());
    const [enableChat, setEnableChat] = useState(true);
    const [enableRecording, setEnableRecording] = useState(true);
    const [backstageMode, setBackstageMode] = useState(false);
    const [creating, setCreating] = useState(false);

    const handleCreate = async () => {
        if (!client || !currentUser) {
            Alert.alert(t('Error'), t('Not authenticated'));
            return;
        }

        if (!title.trim()) {
            Alert.alert(t('Error'), t('Please enter a livestream title'));
            return;
        }

        setCreating(true);

        try {
            const call = client.call('livestream', streamId);

            await call.getOrCreate({
                data: {
                    members: [{
                        user_id: currentUser.id,
                        role: 'host',
                    }],
                    custom: {
                        title: title.trim(),
                        description: description.trim() || undefined,
                        enableChat,
                        enableRecording,
                        backstageMode,
                    },
                    settings_override: {
                        broadcasting: {
                            enabled: true,
                        },
                        recording: {
                            mode: enableRecording ? 'available' : 'disabled',
                        },
                    },
                },
            });

            Alert.alert(
                t('Success'),
                t('Livestream created successfully'),
                [
                    {
                        text: t('OK'),
                        onPress: () => {
                            // router.replace(`/(admin)/sessions/${streamId}/livestream`);
                        },
                    },
                ]
            );
        } catch (error: any) {
            console.error('Error creating livestream:', error);
            Alert.alert(
                t('Error'),
                error.message || t('Failed to create livestream. Please try again.')
            );
        } finally {
            setCreating(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={styles.emoji}>📡</Text>
                        <Text style={styles.headerTitle}>{t('Create Livestream')}</Text>
                        <Text style={styles.headerSubtitle}>
                            {t('Broadcast to multiple viewers')}
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Livestream Title')} *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder={t('Enter livestream title')}
                                placeholderTextColor="#999"
                                value={title}
                                onChangeText={setTitle}
                                autoFocus
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Description')}</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder={t('What will you stream about? (optional)')}
                                placeholderTextColor="#999"
                                value={description}
                                onChangeText={setDescription}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Stream ID')}</Text>
                            <View style={styles.inputWithButton}>
                                <TextInput
                                    style={[styles.input, styles.inputFlex]}
                                    placeholder={t('Stream ID')}
                                    placeholderTextColor="#999"
                                    value={streamId}
                                    onChangeText={setStreamId}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                                <Pressable
                                    style={styles.generateButton}
                                    onPress={() => setStreamId(randomId())}
                                >
                                    <Text style={styles.generateButtonText}>🔄</Text>
                                </Pressable>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <Text style={styles.sectionTitle}>{t('Stream Settings')}</Text>

                        <View style={styles.settingRow}>
                            <View style={styles.settingInfo}>
                                <Text style={styles.settingLabel}>{t('Enable Live Chat')}</Text>
                                <Text style={styles.settingDescription}>
                                    {t('Allow viewers to send messages during the stream')}
                                </Text>
                            </View>
                            <Switch
                                value={enableChat}
                                onValueChange={setEnableChat}
                                trackColor={{ false: '#767577', true: appTheme.colors.primary }}
                                thumbColor="#fff"
                            />
                        </View>

                        <View style={styles.settingRow}>
                            <View style={styles.settingInfo}>
                                <Text style={styles.settingLabel}>{t('Enable Recording')}</Text>
                                <Text style={styles.settingDescription}>
                                    {t('Automatically record this livestream')}
                                </Text>
                            </View>
                            <Switch
                                value={enableRecording}
                                onValueChange={setEnableRecording}
                                trackColor={{ false: '#767577', true: appTheme.colors.primary }}
                                thumbColor="#fff"
                            />
                        </View>

                        <View style={styles.settingRow}>
                            <View style={styles.settingInfo}>
                                <Text style={styles.settingLabel}>{t('Backstage Mode')}</Text>
                                <Text style={styles.settingDescription}>
                                    {t('Prepare before going live to viewers')}
                                </Text>
                            </View>
                            <Switch
                                value={backstageMode}
                                onValueChange={setBackstageMode}
                                trackColor={{ false: '#767577', true: appTheme.colors.primary }}
                                thumbColor="#fff"
                            />
                        </View>

                        <View style={styles.infoBox}>
                            <Text style={styles.infoTitle}>💡 {t('Livestream Features')}</Text>
                            <Text style={styles.infoText}>
                                • {t('Broadcast to unlimited viewers')}{'\n'}
                                • {t('Real-time chat interaction')}{'\n'}
                                • {t('Recording and playback')}{'\n'}
                                • {t('Viewer count and analytics')}
                            </Text>
                        </View>
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <Pressable
                        style={styles.cancelButton}
                        onPress={() => router.back()}
                        disabled={creating}
                    >
                        <Text style={styles.cancelButtonText}>{t('Cancel')}</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.createButton, creating && styles.createButtonDisabled]}
                        onPress={handleCreate}
                        disabled={creating || !title.trim()}
                    >
                        <Text style={styles.createButtonText}>
                            {creating ? t('Creating...') : backstageMode ? t('Enter Backstage') : t('Go Live')}
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    keyboardView: { flex: 1 },
    scrollContent: { flexGrow: 1, padding: 20 },
    header: { alignItems: 'center', marginBottom: 32 },
    emoji: { fontSize: 48, marginBottom: 8 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#000', marginBottom: 4 },
    headerSubtitle: { fontSize: 14, color: '#666' },
    form: { flex: 1 },
    inputGroup: { marginBottom: 20 },
    label: { fontSize: 16, fontWeight: '600', color: '#000', marginBottom: 8 },
    input: { backgroundColor: '#f5f5f5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: '#000', borderWidth: 1, borderColor: '#e0e0e0' },
    textArea: { minHeight: 100, textAlignVertical: 'top', paddingTop: 14 },
    inputWithButton: { flexDirection: 'row', gap: 12 },
    inputFlex: { flex: 1 },
    generateButton: { width: 50, height: 50, backgroundColor: appTheme.colors.primary, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    generateButtonText: { fontSize: 20 },
    divider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 16 },
    settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    settingInfo: { flex: 1, marginRight: 16 },
    settingLabel: { fontSize: 16, fontWeight: '500', color: '#000', marginBottom: 4 },
    settingDescription: { fontSize: 13, color: '#666' },
    infoBox: { backgroundColor: '#FFEBEE', padding: 16, borderRadius: 12, marginTop: 20 },
    infoTitle: { fontSize: 16, fontWeight: '600', color: '#000', marginBottom: 8 },
    infoText: { fontSize: 14, color: '#666', lineHeight: 22 },
    footer: { flexDirection: 'row', padding: 20, gap: 12, borderTopWidth: 1, borderTopColor: '#e0e0e0', backgroundColor: '#fff' },
    cancelButton: { flex: 1, height: 50, backgroundColor: '#f5f5f5', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    cancelButtonText: { fontSize: 16, fontWeight: '600', color: '#666' },
    createButton: { flex: 1, height: 50, backgroundColor: '#FF3B30', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    createButtonDisabled: { backgroundColor: '#ccc' },
    createButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});
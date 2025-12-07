// app/(client)/workout-details/[id].tsx
import useUser from '@/context/user-context/hook';
import { useWorkout } from '@/context/workout-context/context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { WebView } from 'react-native-webview';

const { width } = Dimensions.get('window');

interface ExerciseTimer {
    exerciseId: string;
    timeRemaining: number;
    isRunning: boolean;
}

export default function WorkoutDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { state, actions } = useWorkout();
    const { currentUser } = useUser();

    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [workoutStarted, setWorkoutStarted] = useState(false);
    const [workoutCompleted, setWorkoutCompleted] = useState(false);
    const [totalProgress, setTotalProgress] = useState(0);
    const [exerciseTimers, setExerciseTimers] = useState<ExerciseTimer[]>([]);
    const [videoError, setVideoError] = useState(false);

    const workout = state.currentWorkout;
    const isLoading = state.isLoading;

    useEffect(() => {
        if (id) {
            actions.loadWorkoutDetails(id as string);
        }
    }, [id]);

    useEffect(() => {
        if (workout) {
            const timers = workout.workoutExercises.map(we => ({
                exerciseId: we.exercise.id,
                timeRemaining: we.duration || we.exercise.duration || 60,
                isRunning: false
            }));
            setExerciseTimers(timers);

            const completedExercises = workout.workoutExercises.filter(we =>
                state.todayWorkouts.find(w => w.id === workout.id)?.completed
            );
            if (completedExercises.length === workout.workoutExercises.length) {
                setWorkoutCompleted(true);
                setTotalProgress(100);
            }
        }
    }, [workout]);

    const startWorkout = () => {
        setWorkoutStarted(true);
        if (exerciseTimers.length > 0) {
            startTimer(0);
        }
    };

    const startTimer = (exerciseIndex: number) => {
        const updatedTimers = [...exerciseTimers];
        updatedTimers[exerciseIndex] = {
            ...updatedTimers[exerciseIndex],
            isRunning: true
        };
        setExerciseTimers(updatedTimers);
    };

    const pauseTimer = (exerciseIndex: number) => {
        const updatedTimers = [...exerciseTimers];
        updatedTimers[exerciseIndex] = {
            ...updatedTimers[exerciseIndex],
            isRunning: false
        };
        setExerciseTimers(updatedTimers);
    };

    const completeExercise = async (exerciseIndex: number) => {
        if (!workout) return;

        const progress = ((exerciseIndex + 1) / workout.workoutExercises.length) * 100;
        setTotalProgress(progress);

        await actions.updateWorkoutProgress(workout.id, progress, exerciseIndex === workout.workoutExercises.length - 1);

        const updatedTimers = [...exerciseTimers];
        updatedTimers[exerciseIndex] = {
            ...updatedTimers[exerciseIndex],
            isRunning: false
        };
        setExerciseTimers(updatedTimers);

        if (exerciseIndex < workout.workoutExercises.length - 1) {
            setCurrentExerciseIndex(exerciseIndex + 1);
            startTimer(exerciseIndex + 1);
            setVideoError(false);
        } else {
            setWorkoutCompleted(true);
            Alert.alert('Workout Completed!', `Great job! You've completed ${workout.title}`);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    // Helper function to check if URL is YouTube
    const isYouTubeUrl = (url: string) => {
        return url.includes('youtube.com') || url.includes('youtu.be');
    };

    // Extract YouTube video ID
    const getYouTubeVideoId = (url: string) => {
        if (url.includes('youtube.com/watch?v=')) {
            return url.split('v=')[1]?.split('&')[0];
        } else if (url.includes('youtu.be/')) {
            return url.split('youtu.be/')[1]?.split('?')[0];
        }
        return null;
    };

    // Get YouTube thumbnail
    const getYouTubeThumbnail = (url: string) => {
        const videoId = getYouTubeVideoId(url);
        if (videoId) {
            return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        }
        return null;
    };

    // Safe instruction rendering function
    const renderInstructions = (instructions: any) => {
        if (!instructions || !Array.isArray(instructions)) {
            return null;
        }

        return (
            <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsTitle}>Instructions:</Text>
                {instructions.map((instruction: any, index: number) => {
                    if (typeof instruction === 'string') {
                        return (
                            <View key={index} style={styles.instructionItem}>
                                <Text style={styles.instructionNumber}>{index + 1}</Text>
                                <View style={styles.instructionContent}>
                                    <Text style={styles.instructionText}>{instruction}</Text>
                                </View>
                            </View>
                        );
                    } else {
                        return (
                            <View key={instruction.step || index} style={styles.instructionItem}>
                                <Text style={styles.instructionNumber}>{instruction.step || index + 1}</Text>
                                <View style={styles.instructionContent}>
                                    <Text style={styles.instructionTitle}>
                                        {instruction.title || `Step ${instruction.step || index + 1}`}
                                    </Text>
                                    <Text style={styles.instructionText}>
                                        {instruction.description}
                                    </Text>
                                </View>
                            </View>
                        );
                    }
                })}
            </View>
        );
    };

    // Render exercise tips
    const renderTips = (tips: any) => {
        if (!tips) {
            return null;
        }

        // Handle different formats of tips
        let tipsArray: string[] = [];

        if (Array.isArray(tips)) {
            // Filter and convert to strings
            tipsArray = tips
                .map(tip => {
                    if (typeof tip === 'string') {
                        return tip;
                    } else if (tip && typeof tip === 'object') {
                        // Handle object format
                        return tip.text || tip.tip || tip.description || String(tip);
                    }
                    return null;
                })
                .filter((tip): tip is string => tip !== null && tip.trim() !== '');
        } else if (typeof tips === 'string') {
            // Handle single string tip
            tipsArray = [tips];
        }

        if (tipsArray.length === 0) {
            return null;
        }

        return (
            <View style={styles.tipsContainer}>
                <Text style={styles.tipsTitle}>Pro Tips:</Text>
                {tipsArray.map((tip: string, index: number) => (
                    <View key={`tip-${index}`} style={styles.tipItem}>
                        <Ionicons name="bulb-outline" size={16} color="#B8FF5C" />
                        <Text style={styles.tipText}>{tip}</Text>
                    </View>
                ))}
            </View>
        );
    };

    // Video Placeholder Component
    const VideoPlaceholder = () => (
        <View style={styles.videoPlaceholder}>
            <Ionicons name="videocam-off" size={48} color="#6B7280" />
            <Text style={styles.videoPlaceholderText}>No video available</Text>
        </View>
    );

    // YouTube Video Component
    const YouTubeVideoPlayer = ({ videoUrl }: { videoUrl: string }) => {
        const videoId = getYouTubeVideoId(videoUrl);
        const thumbnail = getYouTubeThumbnail(videoUrl);

        if (!videoId) {
            return (
                <TouchableOpacity
                    style={styles.videoContainer}
                    onPress={() => Linking.openURL(videoUrl)}
                >
                    <View style={styles.videoPlaceholder}>
                        <Ionicons name="logo-youtube" size={48} color="#FF0000" />
                        <Text style={styles.videoPlaceholderText}>YouTube Video</Text>
                        <Text style={styles.videoErrorText}>Tap to open in YouTube</Text>
                    </View>
                </TouchableOpacity>
            );
        }

        return (
            <View style={styles.videoContainer}>
                <WebView
                    style={styles.videoPlayer}
                    source={{
                        html: `
                            <!DOCTYPE html>
                            <html>
                            <head>
                                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
                                <style>
                                    body { 
                                        margin: 0; 
                                        background: #000; 
                                        display: flex;
                                        justify-content: center;
                                        align-items: center;
                                        height: 100vh;
                                    }
                                    .container { 
                                        position: relative; 
                                        width: 100%; 
                                        height: 100%;
                                    }
                                    iframe { 
                                        position: absolute; 
                                        top: 0; 
                                        left: 0; 
                                        width: 100%; 
                                        height: 100%; 
                                        border: none;
                                    }
                                </style>
                            </head>
                            <body>
                                <div class="container">
                                    <iframe
                                        src="https://www.youtube.com/embed/${videoId}?playsinline=1&autoplay=1&controls=1&modestbranding=1&rel=0"
                                        frameborder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowfullscreen
                                    ></iframe>
                                </div>
                            </body>
                            </html>
                        `
                    }}
                    allowsFullscreenVideo
                    javaScriptEnabled
                    domStorageEnabled
                    scrollEnabled={false}
                    mediaPlaybackRequiresUserAction={false}
                />
            </View>
        );
    };

    // Regular Video Player Component using VideoView with useVideoPlayer
    const RegularVideoPlayer = ({ videoUrl }: { videoUrl: string }) => {
        const videoRef = useRef<VideoView>(null);
        const [playerReady, setPlayerReady] = useState(false);

        // Create a video player instance
        const player = useVideoPlayer(videoUrl, (player) => {
            player.loop = false;
            player.muted = false;
            setPlayerReady(true);
        });

        // Handle errors
        useEffect(() => {
            const subscription = player.addListener('statusChange', (status) => {
                if (status.error) {
                    console.error('Video loading error for URL:', videoUrl);
                    setVideoError(true);
                }
            });

            return () => {
                subscription.remove();
                player.pause();
                player.release();
            };
        }, [player, videoUrl]);

        if (!playerReady) {
            return (
                <View style={styles.videoPlaceholder}>
                    <ActivityIndicator size="large" color="#B8FF5C" />
                    <Text style={styles.videoPlaceholderText}>Loading video...</Text>
                </View>
            );
        }

        if (videoError) {
            return (
                <TouchableOpacity
                    style={styles.videoContainer}
                    onPress={() => Linking.openURL(videoUrl)}
                >
                    <View style={styles.videoPlaceholder}>
                        <Ionicons name="alert-circle" size={48} color="#EF4444" />
                        <Text style={styles.videoPlaceholderText}>Failed to load video</Text>
                        <Text style={styles.videoErrorText}>
                            Tap to open video in browser
                        </Text>
                    </View>
                </TouchableOpacity>
            );
        }

        return (
            <View style={styles.videoContainer}>
                <VideoView
                    ref={videoRef}
                    style={styles.videoPlayer}
                    player={player}
                    allowsPictureInPicture
                    nativeControls
                />
            </View>
        );
    };

    // Main Video Player Component
    const ExerciseVideoPlayer = ({ videoUrl }: { videoUrl: string | null | undefined }) => {
        if (!videoUrl) {
            return <VideoPlaceholder />;
        }

        // Check if it's a YouTube URL
        if (isYouTubeUrl(videoUrl)) {
            return <YouTubeVideoPlayer videoUrl={videoUrl} />;
        }

        // Check if it's a direct video file
        const isDirectVideo = /\.(mp4|mov|avi|mkv|webm|m3u8|mpd)$/i.test(videoUrl) ||
            videoUrl.includes('video') ||
            videoUrl.includes('stream');

        if (isDirectVideo) {
            return <RegularVideoPlayer videoUrl={videoUrl} />;
        }

        // For unknown URLs, try to open in browser
        return (
            <TouchableOpacity
                style={styles.videoContainer}
                onPress={() => Linking.openURL(videoUrl)}
            >
                <View style={styles.videoPlaceholder}>
                    <Ionicons name="link" size={48} color="#B8FF5C" />
                    <Text style={styles.videoPlaceholderText}>External Video</Text>
                    <Text style={styles.videoErrorText}>Tap to open in browser</Text>
                </View>
            </TouchableOpacity>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#B8FF5C" />
                <Text style={styles.loadingText}>Loading workout...</Text>
            </View>
        );
    }

    if (!workout) {
        return (
            <View style={styles.errorContainer}>
                <Ionicons name="alert-circle-outline" size={64} color="#6B7280" />
                <Text style={styles.errorText}>Workout not found</Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const currentExercise = workoutStarted ? workout.workoutExercises[currentExerciseIndex] : null;
    const currentTimer = currentExercise ? exerciseTimers.find(t => t.exerciseId === currentExercise.exercise.id) : null;

    return (
        <View style={styles.container}>
            {/* Header with Back Button */}
            <LinearGradient
                colors={['#000', 'transparent']}
                style={styles.headerGradient}
            >
                <TouchableOpacity
                    style={styles.backButtonHeader}
                    onPress={() => router.back()}
                >
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>

                {!workoutStarted && (
                    <View style={styles.headerInfo}>
                        <Text style={styles.workoutType}>{workout.type}</Text>
                        <Text style={styles.workoutTitle}>{workout.title}</Text>
                        <View style={styles.workoutStats}>
                            <View style={styles.stat}>
                                <Ionicons name="time-outline" size={16} color="#fff" />
                                <Text style={styles.statText}>{workout.duration} min</Text>
                            </View>
                            <View style={styles.stat}>
                                <Ionicons name="flame-outline" size={16} color="#fff" />
                                <Text style={styles.statText}>{workout.totalCalories} cal</Text>
                            </View>
                            <View style={styles.stat}>
                                <Ionicons name="barbell-outline" size={16} color="#fff" />
                                <Text style={styles.statText}>{workout.workoutExercises.length} exercises</Text>
                            </View>
                        </View>
                    </View>
                )}
            </LinearGradient>

            {/* Workout Image/Video */}
            {!workoutStarted && (
                <View style={styles.mediaContainer}>
                    {workout.workoutExercises[0]?.exercise.videoUrl ? (
                        <ExerciseVideoPlayer videoUrl={workout.workoutExercises[0].exercise.videoUrl} />
                    ) : (
                        <Image
                            source={{ uri: workout.image || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600' }}
                            style={styles.workoutImage}
                        />
                    )}
                </View>
            )}

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Active Workout View */}
                {workoutStarted && currentExercise && (
                    <View style={styles.activeWorkoutContainer}>
                        <LinearGradient
                            colors={['#B8FF5C', '#10B981']}
                            style={styles.activeWorkoutHeader}
                        >
                            <Text style={styles.activeWorkoutTitle}>Now Playing</Text>
                            <Text style={styles.currentExerciseName}>{currentExercise.exercise.name}</Text>

                            {/* Timer */}
                            <View style={styles.timerContainer}>
                                <Text style={styles.timerText}>
                                    {currentTimer ? formatTime(currentTimer.timeRemaining) : '0:00'}
                                </Text>
                                <Text style={styles.timerLabel}>Time Remaining</Text>
                            </View>

                            {/* Progress */}
                            <View style={styles.workoutProgress}>
                                <Text style={styles.progressText}>
                                    Exercise {currentExerciseIndex + 1} of {workout.workoutExercises.length}
                                </Text>
                                <View style={styles.progressBar}>
                                    <View
                                        style={[
                                            styles.progressFill,
                                            { width: `${((currentExerciseIndex + 1) / workout.workoutExercises.length) * 100}%` }
                                        ]}
                                    />
                                </View>
                            </View>
                        </LinearGradient>

                        {/* Exercise Details */}
                        <View style={styles.exerciseDetail}>
                            {/* Video Player for Current Exercise */}
                            <ExerciseVideoPlayer videoUrl={currentExercise.exercise.videoUrl} />

                            <View style={styles.exerciseStats}>
                                <View style={styles.exerciseStat}>
                                    <Ionicons name="barbell" size={20} color="#B8FF5C" />
                                    <Text style={styles.exerciseStatText}>
                                        {currentExercise.sets || 3} sets × {currentExercise.reps || 12} reps
                                    </Text>
                                </View>
                                <View style={styles.exerciseStat}>
                                    <Ionicons name="time" size={20} color="#B8FF5C" />
                                    <Text style={styles.exerciseStatText}>
                                        {currentExercise.duration || currentExercise.exercise.duration || 60} seconds
                                    </Text>
                                </View>
                                <View style={styles.exerciseStat}>
                                    <Ionicons name="flame" size={20} color="#B8FF5C" />
                                    <Text style={styles.exerciseStatText}>
                                        {currentExercise.exercise.calories || 0} calories
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.exerciseDescription}>
                                {currentExercise.exercise.description || 'Focus on proper form and controlled movements.'}
                            </Text>

                            {/* Tips */}
                            {renderTips(currentExercise.exercise.tips)}

                            {/* Instructions */}
                            {renderInstructions(currentExercise.exercise.instructions)}

                            {/* Action Buttons */}
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.secondaryButton]}
                                    onPress={() => currentTimer?.isRunning ? pauseTimer(currentExerciseIndex) : startTimer(currentExerciseIndex)}
                                >
                                    <Ionicons
                                        name={currentTimer?.isRunning ? "pause" : "play"}
                                        size={24}
                                        color="#000"
                                    />
                                    <Text style={styles.secondaryButtonText}>
                                        {currentTimer?.isRunning ? "Pause" : "Resume"}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.actionButton, styles.primaryButton]}
                                    onPress={() => completeExercise(currentExerciseIndex)}
                                >
                                    <Ionicons name="checkmark" size={24} color="#fff" />
                                    <Text style={styles.primaryButtonText}>Complete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}

                {/* Workout Overview (when not started) */}
                {!workoutStarted && (
                    <View style={styles.overviewContainer}>
                        {/* Progress if already started */}
                        {totalProgress > 0 && (
                            <View style={styles.overallProgress}>
                                <Text style={styles.progressLabel}>Your Progress</Text>
                                <View style={styles.progressBarLarge}>
                                    <View
                                        style={[
                                            styles.progressFillLarge,
                                            { width: `${totalProgress}%` }
                                        ]}
                                    />
                                </View>
                                <Text style={styles.progressPercentage}>{Math.round(totalProgress)}%</Text>
                            </View>
                        )}

                        {/* Workout Description */}
                        <Text style={styles.sectionTitle}>About this Workout</Text>
                        <Text style={styles.description}>
                            {workout.description || `A ${workout.duration}-minute ${workout.type.toLowerCase()} workout designed to challenge your body and improve your fitness.`}
                        </Text>

                        {/* Exercises List */}
                        <Text style={styles.sectionTitle}>
                            Exercises ({workout.workoutExercises.length})
                        </Text>

                        {workout.workoutExercises.map((workoutExercise, index) => {
                            const thumbnail = workoutExercise.exercise.videoUrl &&
                                isYouTubeUrl(workoutExercise.exercise.videoUrl) ?
                                getYouTubeThumbnail(workoutExercise.exercise.videoUrl) :
                                null;
                            return (
                                <TouchableOpacity
                                    key={workoutExercise.exercise.id}
                                    style={styles.exerciseItem}
                                    onPress={() => {
                                        if (workoutStarted) {
                                            setCurrentExerciseIndex(index);
                                            startTimer(index);
                                        }
                                    }}
                                >
                                    {workoutExercise.exercise.videoUrl ? (
                                        <View style={styles.exerciseVideoThumbnail}>
                                            {thumbnail ? (
                                                <Image
                                                    source={{ uri: thumbnail }}
                                                    style={styles.exerciseImage}
                                                />
                                            ) : (
                                                <View style={styles.exerciseVideoThumbnail}>
                                                    <Ionicons name="play-circle" size={24} color="#fff" />
                                                </View>
                                            )}
                                        </View>
                                    ) : (
                                        <Image
                                            source={{ uri: workoutExercise.exercise.image || 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=200' }}
                                            style={styles.exerciseImage}
                                        />
                                    )}

                                    <View style={styles.exerciseInfo}>
                                        <Text style={styles.exerciseName}>{workoutExercise.exercise.name}</Text>
                                        <View style={styles.exerciseMeta}>
                                            <Text style={styles.exerciseDifficulty}>
                                                {workoutExercise.exercise.difficulty}
                                            </Text>
                                            <Text style={styles.exerciseDuration}>
                                                {workoutExercise.duration || workoutExercise.exercise.duration || 60}s
                                            </Text>
                                            {workoutExercise.sets && workoutExercise.reps && (
                                                <Text style={styles.exerciseSets}>
                                                    {workoutExercise.sets}×{workoutExercise.reps}
                                                </Text>
                                            )}
                                            {workoutExercise.exercise.videoUrl && (
                                                <View style={[
                                                    styles.videoBadge,
                                                    isYouTubeUrl(workoutExercise.exercise.videoUrl) ? styles.youtubeBadge : {}
                                                ]}>
                                                    {isYouTubeUrl(workoutExercise.exercise.videoUrl) ? (
                                                        <Ionicons name="logo-youtube" size={10} color="#fff" />
                                                    ) : (
                                                        <Ionicons name="videocam" size={10} color="#fff" />
                                                    )}
                                                    <Text style={styles.videoBadgeText}>
                                                        {isYouTubeUrl(workoutExercise.exercise.videoUrl) ? 'YT' : 'VIDEO'}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>

                                    <View style={styles.exerciseNumber}>
                                        <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}

                        {/* Start Workout Button */}
                        {!workoutCompleted && (
                            <TouchableOpacity
                                style={styles.startButton}
                                onPress={startWorkout}
                            >
                                <LinearGradient
                                    colors={['#B8FF5C', '#10B981']}
                                    style={styles.startButtonGradient}
                                >
                                    <Ionicons name="play" size={24} color="#000" />
                                    <Text style={styles.startButtonText}>
                                        {totalProgress > 0 ? 'Resume Workout' : 'Start Workout'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        )}

                        {/* Completed State */}
                        {workoutCompleted && (
                            <View style={styles.completedContainer}>
                                <Ionicons name="checkmark-circle" size={64} color="#10B981" />
                                <Text style={styles.completedTitle}>Workout Completed!</Text>
                                <Text style={styles.completedSubtitle}>
                                    Great job completing {workout.title}
                                </Text>
                                <TouchableOpacity
                                    style={styles.restartButton}
                                    onPress={() => {
                                        setWorkoutStarted(false);
                                        setWorkoutCompleted(false);
                                        setCurrentExerciseIndex(0);
                                        setTotalProgress(0);
                                        setVideoError(false);
                                    }}
                                >
                                    <Text style={styles.restartButtonText}>Do It Again</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    loadingText: {
        color: '#fff',
        marginTop: 16,
        fontSize: 16,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        padding: 24,
    },
    errorText: {
        color: '#fff',
        fontSize: 18,
        marginTop: 16,
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: '#B8FF5C',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25,
    },
    backButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    headerGradient: {
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 20,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    backButtonHeader: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerInfo: {
        alignItems: 'flex-start',
    },
    workoutType: {
        color: '#B8FF5C',
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    workoutTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    workoutStats: {
        flexDirection: 'row',
        gap: 16,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        color: '#fff',
        fontSize: 14,
    },
    mediaContainer: {
        width: '100%',
        height: 300,
    },
    workoutImage: {
        width: '100%',
        height: '100%',
    },
    videoContainer: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    videoPlayer: {
        width: '100%',
        height: '100%',
    },
    videoPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#1F2937',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    videoPlaceholderText: {
        color: '#9CA3AF',
        fontSize: 16,
        marginTop: 12,
        textAlign: 'center',
    },
    videoErrorText: {
        color: '#B8FF5C',
        fontSize: 12,
        marginTop: 8,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    retryButton: {
        marginTop: 16,
        backgroundColor: '#B8FF5C',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    retryButtonText: {
        color: '#000',
        fontSize: 14,
        fontWeight: '600',
    },
    exerciseVideoThumbnail: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: '#374151',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    exerciseImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
    },
    videoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EF4444',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        gap: 2,
    },
    youtubeBadge: {
        backgroundColor: '#FF0000',
    },
    videoBadgeText: {
        color: '#fff',
        fontSize: 8,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        marginTop: 140,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    activeWorkoutContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    activeWorkoutHeader: {
        padding: 24,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    activeWorkoutTitle: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    currentExerciseName: {
        color: '#000',
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 24,
    },
    timerContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    timerText: {
        color: '#000',
        fontSize: 48,
        fontWeight: 'bold',
    },
    timerLabel: {
        color: '#000',
        fontSize: 14,
        opacity: 0.8,
    },
    workoutProgress: {
        width: '100%',
        alignItems: 'center',
    },
    progressText: {
        color: '#000',
        fontSize: 14,
        marginBottom: 8,
    },
    progressBar: {
        width: '80%',
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#000',
        borderRadius: 3,
    },
    exerciseDetail: {
        padding: 24,
    },
    exerciseStats: {
        marginBottom: 20,
        marginTop: 20,
    },
    exerciseStat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    exerciseStatText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
    exerciseDescription: {
        color: '#9CA3AF',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 24,
    },
    instructionsContainer: {
        marginBottom: 24,
    },
    instructionsTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    instructionItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
        gap: 12,
    },
    instructionNumber: {
        color: '#B8FF5C',
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 2,
    },
    instructionContent: {
        flex: 1,
    },
    instructionTitle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    instructionText: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 20,
        flex: 1,
    },
    tipsContainer: {
        marginBottom: 24,
        backgroundColor: 'rgba(184, 255, 92, 0.1)',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#B8FF5C',
    },
    tipsTitle: {
        color: '#B8FF5C',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
        gap: 8,
    },
    tipText: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 20,
        flex: 1,
        opacity: 0.9,
    },
    overallProgress: {
        backgroundColor: '#1F2937',
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
    },
    progressLabel: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },
    progressBarLarge: {
        height: 8,
        backgroundColor: '#374151',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    progressFillLarge: {
        height: '100%',
        backgroundColor: '#B8FF5C',
        borderRadius: 4,
    },
    progressPercentage: {
        color: '#B8FF5C',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'right',
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    description: {
        color: '#9CA3AF',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 24,
    },
    exerciseItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1F2937',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    exerciseInfo: {
        flex: 1,
        marginLeft: 12,
    },
    exerciseName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    exerciseMeta: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    exerciseDifficulty: {
        color: '#B8FF5C',
        fontSize: 12,
        fontWeight: '500',
        textTransform: 'capitalize',
    },
    exerciseDuration: {
        color: '#9CA3AF',
        fontSize: 12,
    },
    exerciseSets: {
        color: '#9CA3AF',
        fontSize: 12,
    },
    exerciseNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#B8FF5C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    exerciseNumberText: {
        color: '#000',
        fontSize: 14,
        fontWeight: 'bold',
    },
    startButton: {
        marginTop: 24,
        borderRadius: 25,
        overflow: 'hidden',
    },
    startButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        gap: 8,
    },
    startButtonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    completedContainer: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#1F2937',
        borderRadius: 20,
        marginTop: 24,
    },
    completedTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    completedSubtitle: {
        color: '#9CA3AF',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24,
    },
    restartButton: {
        backgroundColor: '#B8FF5C',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25,
    },
    restartButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        gap: 8,
    },
    primaryButton: {
        backgroundColor: '#B8FF5C',
    },
    secondaryButton: {
        backgroundColor: '#fff',
    },
    primaryButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    overviewContainer: {
        padding: 24,
        backgroundColor: '#000',
    },
});
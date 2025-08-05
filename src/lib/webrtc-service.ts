"use client";

import { io, Socket } from 'socket.io-client';
import SimplePeer from 'simple-peer';
import type { WebRTCPeer, WebRTCState } from '@/types';

// Configuration for signaling server
const SIGNALING_SERVER_URL = process.env.NEXT_PUBLIC_SIGNALING_SERVER_URL || 'http://localhost:3000';

export class WebRTCService {
    private socket: Socket | null = null;
    private peers: Map<string, SimplePeer.Instance> = new Map();
    private localStream: MediaStream | null = null;
    private onStateChange: ((state: Partial<WebRTCState>) => void) | null = null;
    private currentUserId: string = '';
    private currentRoom: string = '';

    constructor() {}

    setStateChangeHandler(handler: (state: Partial<WebRTCState>) => void) {
        this.onStateChange = handler;
    }

    private updateState(state: Partial<WebRTCState>) {
        if (this.onStateChange) {
            this.onStateChange(state);
        }
    }

    private generateUserId(): string {
        return Math.random().toString(36).substring(2, 15);
    }

    private connectToSignalingServer(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                console.log(`Connecting to signaling server: ${SIGNALING_SERVER_URL}`);
                
                this.socket = io(SIGNALING_SERVER_URL, {
                    transports: ['websocket', 'polling'],
                    timeout: 10000,
                });

                this.socket.on('connect', () => {
                    console.log('Connected to signaling server');
                    this.setupSocketEventHandlers();
                    resolve();
                });

                this.socket.on('connect_error', (error) => {
                    console.error('Failed to connect to signaling server:', error);
                    reject(new Error(`Failed to connect to signaling server: ${error.message}`));
                });

                this.socket.on('disconnect', (reason) => {
                    console.log('Disconnected from signaling server:', reason);
                    this.updateState({ error: 'Disconnected from server' });
                });

            } catch (error) {
                reject(error);
            }
        });
    }

    private setupSocketEventHandlers() {
        if (!this.socket) return;

        // Handle room users list
        this.socket.on('room-users', (users) => {
            console.log('Existing users in room:', users);
            users.forEach((user: any) => {
                this.createPeerConnection(user.socketId, true, user.username);
            });
        });

        // Handle new user joining
        this.socket.on('user-joined', (data) => {
            console.log('User joined room:', data);
            this.createPeerConnection(data.socketId, false, data.username);
        });

        // Handle user leaving
        this.socket.on('user-left', (data) => {
            console.log('User left room:', data);
            this.removePeer(data.socketId);
        });

        // Handle WebRTC signaling
        this.socket.on('offer', (data) => {
            console.log('Received offer from:', data.from);
            this.handleOffer(data.from, data.offer);
        });

        this.socket.on('answer', (data) => {
            console.log('Received answer from:', data.from);
            this.handleAnswer(data.from, data.answer);
        });

        this.socket.on('ice-candidate', (data) => {
            console.log('Received ICE candidate from:', data.from);
            this.handleIceCandidate(data.from, data.candidate);
        });
    }

    async initializeLocalStream(video: boolean = true, audio: boolean = true): Promise<MediaStream> {
        try {
            // Ensure at least one of audio or video is requested
            if (!video && !audio) {
                console.error('WebRTC Error: Both video and audio are disabled');
                throw new Error('At least one of audio or video must be requested');
            }

            console.log('Initializing local stream with video:', video, 'audio:', audio);

            const stream = await navigator.mediaDevices.getUserMedia({
                video: video ? { 
                    width: { ideal: 1280 }, 
                    height: { ideal: 720 },
                    facingMode: 'user'
                } : false,
                audio: audio
            });
            
            this.localStream = stream;
            this.updateState({ 
                localStream: stream,
                isCameraEnabled: video,
                isMicrophoneEnabled: audio
            });
            return stream;
        } catch (error) {
            let errorMessage = 'Failed to access camera/microphone';
            if (error instanceof DOMException) {
                switch (error.name) {
                    case 'NotAllowedError':
                        errorMessage = 'Camera/microphone access denied. Please allow access and try again.';
                        break;
                    case 'NotFoundError':
                        errorMessage = 'No camera or microphone found on this device.';
                        break;
                    case 'NotReadableError':
                        errorMessage = 'Camera/microphone is already in use by another application.';
                        break;
                    default:
                        errorMessage = error.message || errorMessage;
                }
            }
            this.updateState({ error: errorMessage });
            throw error;
        }
    }

    async joinRoom(roomId: string, username: string): Promise<void> {
        try {
            this.updateState({ isConnecting: true, error: null });

            this.currentUserId = this.generateUserId();
            this.currentRoom = roomId;
            
            // Connect to signaling server first
            await this.connectToSignalingServer();

            // Join the room
            if (this.socket) {
                this.socket.emit('join-room', {
                    roomId,
                    username,
                    userId: this.currentUserId
                });
            }

            this.updateState({
                isConnected: true,
                isConnecting: false,
                currentRoom: roomId,
                currentUsername: username
            });

            console.log(`Joined room ${roomId} as ${username} (ID: ${this.currentUserId})`);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to join room';
            this.updateState({ 
                error: errorMessage, 
                isConnecting: false, 
                isConnected: false 
            });
            throw error;
        }
    }

    private createPeerConnection(peerId: string, initiator: boolean, username?: string) {
        if (this.peers.has(peerId)) {
            return; // Already have a connection
        }

        console.log(`Creating peer connection with ${peerId} (${username}), initiator: ${initiator}`);

        const peer = new SimplePeer({
            initiator,
            trickle: false,
            stream: this.localStream || undefined
        });

        peer.on('signal', (data) => {
            console.log(`Sending signal to ${peerId}:`, data.type);
            if (this.socket) {
                if (data.type === 'offer') {
                    this.socket.emit('offer', {
                        to: peerId,
                        offer: data
                    });
                } else if (data.type === 'answer') {
                    this.socket.emit('answer', {
                        to: peerId,
                        answer: data
                    });
                } else if (data.type === 'candidate') {
                    this.socket.emit('ice-candidate', {
                        to: peerId,
                        candidate: (data as any).candidate
                    });
                }
            }
        });

        peer.on('stream', (stream) => {
            console.log(`Received stream from ${peerId}`);
            this.addRemoteStream(peerId, stream, username);
        });

        peer.on('connect', () => {
            console.log(`Connected to peer ${peerId}`);
        });

        peer.on('error', (err) => {
            console.error(`Peer connection error with ${peerId}:`, err);
            this.removePeer(peerId);
        });

        peer.on('close', () => {
            console.log(`Peer connection closed with ${peerId}`);
            this.removePeer(peerId);
        });

        this.peers.set(peerId, peer);
    }

    private handleOffer(peerId: string, offer: any) {
        console.log(`Handling offer from ${peerId}`);
        if (!this.peers.has(peerId)) {
            this.createPeerConnection(peerId, false);
        }
        const peer = this.peers.get(peerId);
        if (peer) {
            peer.signal(offer);
        }
    }

    private handleAnswer(peerId: string, answer: any) {
        console.log(`Handling answer from ${peerId}`);
        const peer = this.peers.get(peerId);
        if (peer) {
            peer.signal(answer);
        }
    }

    private handleIceCandidate(peerId: string, candidate: any) {
        console.log(`Handling ICE candidate from ${peerId}`);
        const peer = this.peers.get(peerId);
        if (peer) {
            peer.signal({ type: 'candidate', candidate });
        }
    }

    private addRemoteStream(peerId: string, stream: MediaStream, username?: string) {
        console.log(`Adding remote stream from ${peerId}`);
        
        // Get current state and add new stream
        const remoteStreams = new Map<string, MediaStream>();
        const peers = new Map<string, WebRTCPeer>();

        // Keep existing streams/peers and add new one
        remoteStreams.set(peerId, stream);
        peers.set(peerId, {
            id: peerId,
            username: username || `User ${peerId.substring(0, 6)}`,
            stream
        });

        this.updateState({
            remoteStreams,
            peers
        });
    }

    private removePeer(peerId: string) {
        console.log(`Removing peer ${peerId}`);
        const peer = this.peers.get(peerId);
        if (peer) {
            peer.destroy();
            this.peers.delete(peerId);
        }

        // Update state to remove remote stream
        const remoteStreams = new Map<string, MediaStream>();
        const peers = new Map<string, WebRTCPeer>();

        this.updateState({
            remoteStreams,
            peers
        });
    }

    toggleCamera(): void {
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                this.updateState({ isCameraEnabled: videoTrack.enabled });
                
                // Log the state for debugging
                console.log('Camera toggled to:', videoTrack.enabled);
            }
        }
    }

    toggleMicrophone(): void {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                this.updateState({ isMicrophoneEnabled: audioTrack.enabled });
                
                // Log the state for debugging
                console.log('Microphone toggled to:', audioTrack.enabled);
            }
        }
    }

    leaveRoom(): void {
        console.log('Leaving room');
        
        // Clean up local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }

        // Clean up peers
        this.peers.forEach(peer => {
            peer.destroy();
        });
        this.peers.clear();

        // Leave the room and disconnect from signaling server
        if (this.socket) {
            this.socket.emit('leave-room');
            this.socket.disconnect();
            this.socket = null;
        }

        this.updateState({
            isConnected: false,
            isConnecting: false,
            localStream: null,
            remoteStreams: new Map(),
            peers: new Map(),
            currentRoom: null,
            currentUsername: null,
            isCameraEnabled: false,
            isMicrophoneEnabled: false
        });
    }

    getLocalStream(): MediaStream | null {
        return this.localStream;
    }
}

export const webRTCService = new WebRTCService();

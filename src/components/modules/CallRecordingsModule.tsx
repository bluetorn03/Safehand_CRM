import React, { useState, useEffect } from 'react';
import {
  Headphones,
  Search,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  ShieldAlert,
  Clock,
  PhoneIncoming,
  PhoneOutgoing,
  Lock,
  History,
  CheckCircle2
} from 'lucide-react';
import { CallPurpose, CallRecording, UserRole } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDateTime } from '../../services/financialUtils';
import { Modal } from '../ui/Modal';

interface CallRecordingsModuleProps {
  userRole: UserRole;
}

export const CallRecordingsModule: React.FC<CallRecordingsModuleProps> = ({ userRole }) => {
  const [recordings, setRecordings] = useState<CallRecording[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRecordingId, setActiveRecordingId] = useState<string | null>(null);

  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  // Access history modal
  const [accessModalRecording, setAccessModalRecording] = useState<CallRecording | null>(null);
  const [accessReasonInput, setAccessReasonInput] = useState('');

  const refreshRecordings = () => {
    const list = dataService.getCallRecordings();
    setRecordings(list);
    if (!activeRecordingId && list.length > 0) {
      setActiveRecordingId(list[0].id);
    }
  };

  useEffect(() => {
    refreshRecordings();
  }, []);

  const activeRecording = recordings.find((r) => r.id === activeRecordingId) || recordings[0];

  // Simulated audio timer
  useEffect(() => {
    let interval: any;
    if (isPlaying && activeRecording) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= activeRecording.durationSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, activeRecording]);

  const handlePlayToggle = (rec: CallRecording) => {
    if (activeRecordingId !== rec.id) {
      setActiveRecordingId(rec.id);
      setCurrentTime(0);
      setIsPlaying(true);
      // Auto-log access for supervisory audit
      dataService.logCallAccess(rec.id, 'Playback accessed for customer compliance verification');
      refreshRecordings();
    } else {
      setIsPlaying(!isPlaying);
      if (!isPlaying) {
        dataService.logCallAccess(rec.id, 'Playback resumed');
        refreshRecordings();
      }
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const filtered = recordings.filter((r) => {
    return (
      r.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.phone.includes(searchTerm) ||
      r.recordingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.purpose.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-5">
      {/* Privacy Notice Banner */}
      <div className="p-4 bg-slate-900 text-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="font-semibold text-white">Private Recording & Statutory Compliance: </span>
            <span className="text-slate-300">
              All telephone recordings are encrypted. Every playback and audit event is permanently logged with operator ID, IP address, and timestamp.
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Active Audio Player on Top/Left, Recording Archives on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Audio Player Workbench (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col justify-between">
          {activeRecording ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Audio Playback Console
                  </div>
                  <div className="font-bold text-slate-900 text-base mt-0.5">
                    {activeRecording.clientName}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    {activeRecording.recordingId} · {activeRecording.phone}
                  </div>
                </div>

                <button
                  onClick={() => setAccessModalRecording(activeRecording)}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Access History ({activeRecording.accessLogs.length})</span>
                </button>
              </div>

              {/* Call Details Card */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500">Call Type</span>
                  <div className="font-medium text-slate-900 flex items-center gap-1 capitalize">
                    {activeRecording.callDirection === 'inbound' ? (
                      <PhoneIncoming className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <PhoneOutgoing className="w-3.5 h-3.5 text-indigo-600" />
                    )}
                    <span>{activeRecording.callDirection} Call</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500">Purpose</span>
                  <div className="font-medium text-slate-900 capitalize">
                    {activeRecording.purpose.replace(/_/g, ' ')}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500">Duration</span>
                  <div className="font-mono text-slate-900">
                    {formatSeconds(activeRecording.durationSeconds)}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500">Staff Agent</span>
                  <div className="text-slate-900">{activeRecording.staffAgent}</div>
                </div>
              </div>

              {/* Notes */}
              <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-lg text-xs text-slate-700">
                <span className="font-semibold text-slate-800">Call Notes: </span>
                {activeRecording.notes}
              </div>

              {/* Animated Waveform Visualizer Simulation */}
              <div className="p-4 bg-slate-900 rounded-xl space-y-3">
                <div className="h-16 flex items-center justify-between gap-1 px-2">
                  {[24, 45, 78, 60, 92, 34, 55, 80, 40, 65, 88, 30, 48, 70, 85, 42, 60, 75, 95, 50, 35, 62, 80, 45].map((height, i) => {
                    const isActiveBar = (i / 24) * activeRecording.durationSeconds <= currentTime;
                    return (
                      <div
                        key={i}
                        className={`w-1 rounded-full transition-all duration-150 ${
                          isActiveBar
                            ? isPlaying
                              ? 'bg-indigo-400'
                              : 'bg-indigo-500'
                            : 'bg-slate-700'
                        }`}
                        style={{
                          height: isPlaying ? `${Math.max(12, height * (0.8 + Math.random() * 0.4))}%` : `${height}%`
                        }}
                      />
                    );
                  })}
                </div>

                {/* Scrubber Range */}
                <input
                  type="range"
                  min="0"
                  max={activeRecording.durationSeconds}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />

                {/* Controls Bar */}
                <div className="flex items-center justify-between text-slate-300 text-xs">
                  <span className="font-mono tabular-nums text-white">
                    {formatSeconds(currentTime)} / {formatSeconds(activeRecording.durationSeconds)}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setCurrentTime(0)}
                      className="p-1.5 hover:text-white rounded-lg transition-colors cursor-pointer"
                      title="Rewind to start"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handlePlayToggle(activeRecording)}
                      className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-transform active:scale-95 cursor-pointer shadow-md"
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Playback speed selector */}
                  <div className="flex items-center gap-1 font-mono text-[11px]">
                    {[1, 1.25, 1.5].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${
                          playbackSpeed === spd ? 'bg-indigo-600 text-white font-bold' : 'hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              No recordings available.
            </div>
          )}
        </div>

        {/* Recordings Table Archive (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search recordings by client, phone, purpose..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <span className="text-[11px] text-slate-400">{filtered.length} files stored</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Call Reference</th>
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Purpose</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rec) => {
                  const isSelected = activeRecording?.id === rec.id;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => {
                        setActiveRecordingId(rec.id);
                        setCurrentTime(0);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-indigo-50/50 font-medium' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-mono font-semibold text-slate-900">{rec.recordingId}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{formatDateTime(rec.timestamp)}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{rec.clientName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{rec.phone}</div>
                      </td>
                      <td className="py-3 px-3 capitalize text-slate-700">
                        {rec.purpose.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">
                        {formatSeconds(rec.durationSeconds)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayToggle(rec);
                          }}
                          className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            isSelected && isPlaying
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isSelected && isPlaying ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL: Call Access History Logs */}
      {accessModalRecording && (
        <Modal
          isOpen={true}
          onClose={() => setAccessModalRecording(null)}
          title={`Call Recording Access History: ${accessModalRecording.recordingId}`}
          subtitle={`Client: ${accessModalRecording.clientName} · Compliance Access Log`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="text-slate-500">
              Audit entries recorded each time an employee or auditor listens to or downloads this telephone record:
            </div>

            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {accessModalRecording.accessLogs.length === 0 ? (
                <div className="p-4 text-center text-slate-400">
                  No previous supervisory playback access logged.
                </div>
              ) : (
                accessModalRecording.accessLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-white hover:bg-slate-50 space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-slate-900">{log.accessedBy}</span>
                      <span className="text-slate-400">{log.accessedAt}</span>
                    </div>
                    <div className="text-slate-700">
                      Reason: <span className="italic">{log.reason}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      IP: {log.ipAddress} · Device: {log.device}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setAccessModalRecording(null)}
                className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

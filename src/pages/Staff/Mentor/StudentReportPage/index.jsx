import { useState, useMemo, useContext, useEffect } from 'react';
import {
  Box,
  Flex,
  Text,
  Badge,
  Select,
  Input,
  Button,
  Tooltip,
  Skeleton,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast
} from '@chakra-ui/react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  FiClipboard,
  FiRefreshCw,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiDownload,
  FiSend
} from 'react-icons/fi';
import { getStudentReportSchedule, submitStudentReport } from '@/features/mentor/mentorApiService';
import { AuthContext } from '@/context/AuthContext';
import { ROLES } from '@/utils/constants/accessControl';
import { StyledStudentReportPage } from './StudentReportPage.styled';

// Dropdown options sesuai listdropdown_studentreport.png
const ATTENDANCE_OPTIONS = ['Hadir', 'Tidak Hadir'];
const SCORE_OPTIONS = ['Tidak bisa nilai', '1', '2', '3', '4', '5'];
const PAGE_OPTIONS = ['1', '2', '3', '4', '5'];
const SUBMIT_OPTIONS = [
  'Tidak share screen, Tidak kumpul',
  'Lupa screenshot',
  'Ada screenshot',
  'Kumpul'
];
const MASTERPIECE_SUBMIT_OPTIONS = [
  'Tidak mengerjakan',
  'Research',
  'Tidak share screen, Tidak kumpul',
  'Lupa screenshot',
  'Ada screenshot',
  'Kumpul'
];

const EMPTY_REPORT_FIELDS = {
  level: '',
  tema: '',
  attendance: '',
  brief_acceptance: '',
  visual_perception_value: '',
  quality: '',
  concentration: '',
  study_case_page: '',
  study_case_score: '',
  study_case_submit: '',
  masterpiece_score: '',
  masterpiece_submit: '',
  link: '',
  kendala: ''
};

const getTodayYMD = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Bangun composite key unik per siswa+sesi agar isian tidak bergeser walau urutan baris berubah saat refresh
const attachStableKeys = (items) => {
  const counts = {};
  return items.map((item) => {
    const baseKey = [
      item.tanggal || '',
      item.time || '',
      item.student_name || '',
      item.studio || '',
      item.group || '',
      item.class_type || '',
      item.mentor || ''
    ]
      .join('|')
      .toLowerCase();

    counts[baseKey] = (counts[baseKey] || 0) + 1;
    return {
      ...item,
      _rowKey: `${baseKey}#${counts[baseKey]}`
    };
  });
};

function MentorStudentReportPage() {
  const toast = useToast();
  const authContext = useContext(AuthContext);
  const currentUser = authContext?.currentUser || authContext?.user || null;
  const isAdmin =
    currentUser?.role === ROLES.ADMIN || currentUser?.role === ROLES.SUPER_ADMIN;
  const userCodeName = String(currentUser?.codeName || '').trim().toUpperCase();

  const [adminMentorOverride, setAdminMentorOverride] = useState('');
  const effectiveMentorCode = isAdmin
    ? adminMentorOverride || userCodeName
    : userCodeName;

  const todayYMD = useMemo(() => getTodayYMD(), []);
  const draftStorageKey = `mentor_student_report_draft_${effectiveMentorCode || 'NONE'}_${todayYMD}`;

  // Draft map keyed by _rowKey
  const [drafts, setDrafts] = useState({});

  // Load draft when mentor/date key changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        setDrafts(JSON.parse(saved));
      } else {
        setDrafts({});
      }
    } catch {
      setDrafts({});
    }
  }, [draftStorageKey]);

  // Persist draft automatically
  const updateField = (rowKey, field, value) => {
    setDrafts((prev) => {
      const next = {
        ...prev,
        [rowKey]: {
          ...EMPTY_REPORT_FIELDS,
          ...(prev[rowKey] || {}),
          [field]: value
        }
      };
      try {
        localStorage.setItem(draftStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const {
    data: reportData,
    isLoading,
    isRefetching,
    error,
    refetch
  } = useQuery({
    queryKey: ['mentor', 'studentReport', effectiveMentorCode, todayYMD],
    queryFn: () => getStudentReportSchedule(effectiveMentorCode),
    enabled: Boolean(effectiveMentorCode) || isAdmin,
    staleTime: 2 * 60 * 1000
  });

  const availableMentors = useMemo(() => reportData?.available_mentors || [], [reportData]);
  const rawItems = useMemo(() => reportData?.items || [], [reportData]);
  const keyedItems = useMemo(() => attachStableKeys(rawItems), [rawItems]);
  const isUnconfigured = Boolean(reportData?.unconfigured);

  const filledCount = useMemo(() => {
    return keyedItems.filter((item) => {
      const entry = drafts[item._rowKey];
      if (!entry) return false;
      return Object.values(entry).some((v) => String(v || '').trim() !== '');
    }).length;
  }, [keyedItems, drafts]);

  const submitMutation = useMutation({
    mutationFn: (payloadItems) => submitStudentReport(payloadItems),
    onSuccess: (res) => {
      const summary = res || {};
      toast({
        title: 'Submit ke ESO Berhasil',
        description: `Total ${summary.total ?? keyedItems.length} siswa diproses (${summary.inserted ?? 0} baru, ${summary.updated ?? 0} diupdate | Lengkap: ${summary.complete ?? 0}, New Update: ${summary.new_update ?? 0}, in Update: ${summary.in_update ?? 0}).`,
        status: 'success',
        duration: 6000,
        isClosable: true
      });
    },
    onError: (err) => {
      toast({
        title: 'Gagal Submit ke ESO',
        description: err?.message || 'Terjadi kendala saat mengirim data ke sheet Testing SR.',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
  });

  const handleSubmitToEso = () => {
    if (keyedItems.length === 0) return;
    const payloadItems = keyedItems.map((item) => {
      const d = drafts[item._rowKey] || EMPTY_REPORT_FIELDS;
      return {
        tanggal: item.tanggal,
        time: item.time,
        student_name: item.student_name,
        modul: item.modul,
        group: item.group,
        class_type: item.class_type,
        mentor: item.mentor,
        ...d
      };
    });
    submitMutation.mutate(payloadItems);
  };

  const handleRefresh = async () => {
    try {
      await refetch();
      toast({
        title: 'Data Siswa Diperbarui',
        description: 'Daftar siswa hari ini diperbarui tanpa menghilangkan isian yang sudah terisi.',
        status: 'success',
        duration: 3000,
        isClosable: true
      });
    } catch {
      toast({
        title: 'Gagal Memperbarui',
        description: 'Terjadi kendala saat mengambil data jadwal hari ini.',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    }
  };

  const handleExportCsv = () => {
    if (keyedItems.length === 0) return;

    const headers = [
      'Tanggal', 'Time', 'Student Name', 'Studio', 'Group', 'Class', 'Mentor',
      'Level', 'Tema', 'Attendance', 'Brief Acceptance', 'Visual Perception Value',
      'Quality', 'Concentration / Class Habit', 'Study Case - Page', 'Study Case - Score',
      'Study Case - Submit', 'Masterpiece - Score', 'Masterpiece - Submit', 'Link', 'Kendala'
    ];

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = keyedItems.map((item) => {
      const d = drafts[item._rowKey] || EMPTY_REPORT_FIELDS;
      return [
        item.tanggal,
        item.time,
        item.student_name,
        item.studio,
        item.group,
        item.class_type,
        item.mentor,
        d.level,
        d.tema,
        d.attendance,
        d.brief_acceptance,
        d.visual_perception_value,
        d.quality,
        d.concentration,
        d.study_case_page,
        d.study_case_score,
        d.study_case_submit,
        d.masterpiece_score,
        d.masterpiece_submit,
        d.link,
        d.kendala
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-report-${effectiveMentorCode || 'all'}-${todayYMD}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <StyledStudentReportPage>
      {/* Header */}
      <div className="header-section">
        <div>
          <h1 className="page-title">
            <span className="icon-badge">
              <FiClipboard />
            </span>
            Student Report
          </h1>
          <p className="page-subtitle">
            Penilaian harian siswa sesuai jadwal hari ini (hanya status Regular/Blank, New, Trial, dan Retention).
          </p>
        </div>

        <Flex gap={2} wrap="wrap">
          <Tooltip label="Tarik ulang jadwal hari ini (isian yang sudah diisi tetap aman)" hasArrow>
            <Button
              leftIcon={<FiRefreshCw className={isRefetching ? 'spin-icon' : ''} />}
              onClick={handleRefresh}
              isLoading={isRefetching}
              colorScheme="orange"
              variant="outline"
              size="sm"
              borderRadius="10px"
              fontWeight="600"
            >
              Refresh Data Siswa
            </Button>
          </Tooltip>
          <Button
            leftIcon={<FiDownload />}
            onClick={handleExportCsv}
            isDisabled={keyedItems.length === 0}
            colorScheme="green"
            variant="outline"
            size="sm"
            borderRadius="10px"
            fontWeight="600"
          >
            Export CSV
          </Button>
          <Button
            leftIcon={<FiSend />}
            onClick={handleSubmitToEso}
            isLoading={submitMutation.isPending}
            loadingText="Mengirim..."
            isDisabled={keyedItems.length === 0 || isUnconfigured}
            colorScheme="orange"
            size="sm"
            borderRadius="10px"
            fontWeight="700"
          >
            Submit ke ESO
          </Button>
        </Flex>
      </div>

      {isUnconfigured && (
        <Alert status="warning" borderRadius="12px" mb={4}>
          <AlertIcon />
          <Box>
            <AlertTitle>Endpoint GAS Mentor Belum Dikonfigurasi</AlertTitle>
            <AlertDescription fontSize="sm">
              Isi <code>VITE_API_MENTOR_ENDPOINT</code> di <code>.env.local</code> dan environment Vercel.
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {!effectiveMentorCode && !isAdmin && (
        <Alert status="warning" borderRadius="12px" mb={4}>
          <AlertIcon />
          <Box>
            <AlertTitle>Kode Mentor (codeName) Belum Terdeteksi di Session</AlertTitle>
            <AlertDescription fontSize="sm">
              Akun Anda belum memiliki <code>codeName</code> pada session login. Pastikan kolom <code>codeName</code> terisi di sheet Users lalu login ulang.
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {/* Meta & Controls Bar */}
      <div className="controls-bar">
        <div className="meta-group">
          <Badge colorScheme="orange" px={3} py={1.5} borderRadius="8px" fontSize="0.82rem">
            <Flex align="center" gap={1.5}>
              <FiCalendar />
              Hari Ini: {reportData?.date || todayYMD}
            </Flex>
          </Badge>

          <Badge colorScheme="blue" px={3} py={1.5} borderRadius="8px" fontSize="0.82rem">
            <Flex align="center" gap={1.5}>
              <FiUser />
              Mentor: {effectiveMentorCode || (isAdmin ? 'Semua Mentor' : '-')}
            </Flex>
          </Badge>

          <Badge colorScheme="green" px={3} py={1.5} borderRadius="8px" fontSize="0.82rem">
            <Flex align="center" gap={1.5}>
              <FiCheckCircle />
              Terisi: {filledCount} / {keyedItems.length} Siswa
            </Flex>
          </Badge>
        </div>

        <div className="action-group">
          {isAdmin && (
            <Select
              size="sm"
              maxW="220px"
              borderRadius="8px"
              value={adminMentorOverride}
              onChange={(e) => setAdminMentorOverride(e.target.value)}
            >
              <option value="">Semua Mentor (Admin Preview)</option>
              {availableMentors.map((m) => (
                <option key={m} value={m}>
                  Mentor: {m}
                </option>
              ))}
            </Select>
          )}
          <Text fontSize="xs" color="gray.500">
            Draft tersimpan otomatis per siswa &amp; jam
          </Text>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <Box>
          <Skeleton height="48px" borderRadius="12px" mb={3} />
          <Skeleton height="360px" borderRadius="14px" />
        </Box>
      ) : error ? (
        <Alert status="error" borderRadius="12px">
          <AlertIcon />
          <Box>
            <AlertTitle>Gagal memuat data Student Report</AlertTitle>
            <AlertDescription fontSize="sm">{error.message}</AlertDescription>
          </Box>
        </Alert>
      ) : keyedItems.length === 0 ? (
        <div className="table-wrapper">
          <div className="empty-state">
            <Text fontSize="lg" fontWeight="700" mb={1}>
              Tidak ada siswa terjadwal hari ini
            </Text>
            <Text fontSize="sm">
              Belum ada jadwal untuk mentor <strong>{effectiveMentorCode || '-'}</strong> pada tanggal{' '}
              <strong>{reportData?.date || todayYMD}</strong> (atau seluruh siswa berstatus Cuti/Cancel).
            </Text>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th className="auto-col sticky-col-no">No</th>
                <th className="auto-col sticky-col-name">Student Name</th>
                <th className="auto-col">Tanggal</th>
                <th className="auto-col">Time</th>
                <th className="auto-col">Studio</th>
                <th className="auto-col">Group</th>
                <th className="auto-col">Class</th>
                <th className="auto-col">Mentor</th>
                <th className="manual-col">Level</th>
                <th className="manual-col">Tema</th>
                <th className="manual-col">Attendance</th>
                <th className="manual-col">Brief Acceptance</th>
                <th className="manual-col">Visual Perception Value</th>
                <th className="manual-col">Quality</th>
                <th className="manual-col">Concentration / Class Habit</th>
                <th className="manual-col">Study Case - Page</th>
                <th className="manual-col">Study Case - Score</th>
                <th className="manual-col">Study Case - Submit</th>
                <th className="manual-col">Masterpiece - Score</th>
                <th className="manual-col">Masterpiece - Submit</th>
                <th className="manual-col">Link</th>
                <th className="manual-col">Kendala</th>
              </tr>
            </thead>
            <tbody>
              {keyedItems.map((item, idx) => {
                const entry = drafts[item._rowKey] || EMPTY_REPORT_FIELDS;
                return (
                  <tr key={item._rowKey}>
                    <td className="sticky-col-no">{idx + 1}</td>
                    <td className="sticky-col-name">
                      <Flex align="center" justify="space-between" gap={2}>
                        <span>{item.student_name}</span>
                        {item.status && (
                          <Badge colorScheme="purple" fontSize="0.65rem" borderRadius="full">
                            {item.status}
                          </Badge>
                        )}
                      </Flex>
                    </td>
                    <td className="readonly-cell">{item.tanggal}</td>
                    <td className="readonly-cell">{item.time}</td>
                    <td className="readonly-cell">{item.studio || '-'}</td>
                    <td className="readonly-cell">{item.group || '-'}</td>
                    <td className="readonly-cell">{item.class_type || '-'}</td>
                    <td className="readonly-cell">{item.mentor || '-'}</td>

                    <td className="input-cell narrow">
                      <Input
                        size="xs"
                        placeholder="Level"
                        value={entry.level}
                        onChange={(e) => updateField(item._rowKey, 'level', e.target.value)}
                      />
                    </td>
                    <td className="input-cell wide">
                      <Input
                        size="xs"
                        placeholder="Tema..."
                        value={entry.tema}
                        onChange={(e) => updateField(item._rowKey, 'tema', e.target.value)}
                      />
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.attendance}
                        onChange={(e) => updateField(item._rowKey, 'attendance', e.target.value)}
                      >
                        {ATTENDANCE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.brief_acceptance}
                        onChange={(e) => updateField(item._rowKey, 'brief_acceptance', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.visual_perception_value}
                        onChange={(e) => updateField(item._rowKey, 'visual_perception_value', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.quality}
                        onChange={(e) => updateField(item._rowKey, 'quality', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.concentration}
                        onChange={(e) => updateField(item._rowKey, 'concentration', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell narrow">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.study_case_page}
                        onChange={(e) => updateField(item._rowKey, 'study_case_page', e.target.value)}
                      >
                        {PAGE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.study_case_score}
                        onChange={(e) => updateField(item._rowKey, 'study_case_score', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell wide">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.study_case_submit}
                        onChange={(e) => updateField(item._rowKey, 'study_case_submit', e.target.value)}
                      >
                        {SUBMIT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.masterpiece_score}
                        onChange={(e) => updateField(item._rowKey, 'masterpiece_score', e.target.value)}
                      >
                        {SCORE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell wide">
                      <Select
                        size="xs"
                        placeholder="Pilih..."
                        value={entry.masterpiece_submit}
                        onChange={(e) => updateField(item._rowKey, 'masterpiece_submit', e.target.value)}
                      >
                        {MASTERPIECE_SUBMIT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="input-cell wide">
                      <Input
                        size="xs"
                        placeholder="https://..."
                        value={entry.link}
                        onChange={(e) => updateField(item._rowKey, 'link', e.target.value)}
                      />
                    </td>
                    <td className="input-cell wide">
                      <Input
                        size="xs"
                        placeholder="Kendala (jika ada)..."
                        value={entry.kendala}
                        onChange={(e) => updateField(item._rowKey, 'kendala', e.target.value)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </StyledStudentReportPage>
  );
}

export default MentorStudentReportPage;

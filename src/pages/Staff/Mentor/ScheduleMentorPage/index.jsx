import { useState, useMemo, useContext } from 'react';
import {
  Box,
  Flex,
  Text,
  Badge,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  Button,
  IconButton,
  Tooltip,
  Skeleton,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  FiCalendar,
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiUsers,
  FiClock
} from 'react-icons/fi';
import { getMentorSchedule } from '@/features/mentor/mentorApiService';
import { AuthContext } from '@/context/AuthContext';
import { StyledScheduleMentorPage } from './ScheduleMentorPage.styled';

// Modul color themes (sesuai setSchedule.js & schedule.jpeg)
const MODUL_COLORS = [
  { key: 'FULL TIME', bg: '#434343', text: '#ffffff' },
  { key: 'PERSONAL MENTORING', bg: '#434343', text: '#ffffff' },
  { key: 'PORTFOLIO', bg: '#e69138', text: '#ffffff' },
  { key: 'FOUNDATION', bg: '#cc0000', text: '#ffffff' },
  { key: 'DRAWING', bg: '#6aa84f', text: '#ffffff' },
  { key: 'PAINTING', bg: '#1155cc', text: '#ffffff' },
  { key: 'DIGITAL', bg: '#741b47', text: '#ffffff' },
  { key: 'BOOTCAMP', bg: '#503d3d', text: '#ffffff' },
  { key: 'BABY CARROT', bg: '#FF7F7F', text: '#ffffff' }
];

// Status siswa colors (sesuai legend.jpeg & setSchedule.js)
const STATUS_LEGEND = [
  { key: '', label: 'Regular (Blank)', bg: '#ffffff', text: '#000000' },
  { key: 'cuti', label: 'Cuti', bg: '#fcd7d7', text: '#570513' },
  { key: 'new', label: 'New', bg: '#d4e9cf', text: '#184a0c' },
  { key: 'trial', label: 'Trial', bg: '#acb2b8', text: '#1b1b1b' },
  { key: 'retention', label: 'Retention', bg: '#a3d9ed', text: '#292626' },
  { key: 'private', label: 'Private', bg: '#fa5fea', text: '#000000' }
];

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const toYMD = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Generate semua tanggal dalam tahun aktif kecuali hari Minggu
const generateNonSundayDates = (year) => {
  const options = [];
  const cursor = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);

  while (cursor <= end) {
    if (cursor.getDay() !== 0) {
      const ymd = toYMD(cursor);
      const dayName = DAY_NAMES_ID[cursor.getDay()];
      const d = cursor.getDate();
      const m = cursor.getMonth() + 1;
      const monthName = MONTH_NAMES_ID[cursor.getMonth()];
      options.push({
        value: ymd,
        label: `${dayName}, ${d} ${monthName} ${year} (${d}/${m})`
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return options;
};

const getDefaultDateYMD = () => {
  const now = new Date();
  // Jika hari ini Minggu (0), geser ke Senin besok
  if (now.getDay() === 0) {
    now.setDate(now.getDate() + 1);
  }
  return toYMD(now);
};

const getModulStyle = (modulName) => {
  const upper = String(modulName || '').toUpperCase();
  const found = MODUL_COLORS.find((item) => upper.includes(item.key));
  return found || { bg: '#4a5568', text: '#ffffff' };
};

const getStatusStyle = (statusName) => {
  const lower = String(statusName || '').trim().toLowerCase();
  const found = STATUS_LEGEND.find((item) => item.key === lower);
  return found || { bg: '#ffffff', text: '#000000' };
};

function ScheduleMentorPage() {
  const toast = useToast();
  const authContext = useContext(AuthContext);
  const user = authContext?.currentUser || authContext?.user || null;
  const myMentorCode = String(user?.codeName || '').trim().toUpperCase();

  const [selectedDate, setSelectedDate] = useState(getDefaultDateYMD);
  const [selectedMentorFilter, setSelectedMentorFilter] = useState('ALL');
  const [searchStudent, setSearchStudent] = useState('');

  const selectedYear = useMemo(() => {
    const parsed = parseInt(selectedDate.slice(0, 4), 10);
    return isNaN(parsed) ? new Date().getFullYear() : parsed;
  }, [selectedDate]);

  const dateOptions = useMemo(() => generateNonSundayDates(selectedYear), [selectedYear]);

  const {
    data: scheduleData,
    isLoading,
    isRefetching,
    error,
    refetch
  } = useQuery({
    queryKey: ['mentor', 'schedule', selectedDate],
    queryFn: () => getMentorSchedule(selectedDate),
    enabled: Boolean(selectedDate),
    staleTime: 3 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true
  });

  const handleRefresh = async () => {
    try {
      await refetch();
      toast({
        title: 'Jadwal Diperbarui',
        description: `Data jadwal tanggal ${selectedDate} berhasil disinkronisasi.`,
        status: 'success',
        duration: 2500,
        isClosable: true
      });
    } catch {
      toast({
        title: 'Gagal Memperbarui',
        description: 'Terjadi kendala saat mengambil jadwal mentor.',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    }
  };

  const handleStepDate = (direction) => {
    const idx = dateOptions.findIndex((opt) => opt.value === selectedDate);
    if (idx === -1) return;
    const nextIdx = idx + direction;
    if (nextIdx >= 0 && nextIdx < dateOptions.length) {
      setSelectedDate(dateOptions[nextIdx].value);
    }
  };

  const allMentors = useMemo(() => scheduleData?.mentors || [], [scheduleData]);
  const allItems = useMemo(() => scheduleData?.items || [], [scheduleData]);

  // Filter items by search & mentor filter
  const filteredItems = useMemo(() => {
    const q = searchStudent.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedMentorFilter !== 'ALL' && item.mentor !== selectedMentorFilter) {
        return false;
      }
      if (q && !String(item.student_name || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allItems, selectedMentorFilter, searchStudent]);

  // Columns (Mentors) to display
  const visibleMentors = useMemo(() => {
    if (selectedMentorFilter !== 'ALL') {
      return allMentors.includes(selectedMentorFilter) ? [selectedMentorFilter] : [];
    }
    if (searchStudent.trim()) {
      const activeSet = new Set(filteredItems.map((i) => i.mentor));
      return allMentors.filter((m) => activeSet.has(m));
    }
    return allMentors;
  }, [allMentors, selectedMentorFilter, searchStudent, filteredItems]);

  // Rows (Times) to display
  const visibleTimes = useMemo(() => {
    const timeSet = new Set(filteredItems.map((i) => i.time).filter(Boolean));
    return Array.from(timeSet).sort();
  }, [filteredItems]);

  // Build grouped map: gridMap[time][mentor] = [ { key, ruangan, modul, age_group, class_type, students: [] } ]
  const gridMap = useMemo(() => {
    const map = {};
    filteredItems.forEach((item) => {
      const t = item.time || '-';
      const m = item.mentor || '-';
      if (!map[t]) map[t] = {};
      if (!map[t][m]) map[t][m] = [];

      const groupKey = `${item.ruangan}|${item.modul}|${item.age_group}|${item.class_type}`;
      let block = map[t][m].find((b) => b.key === groupKey);
      if (!block) {
        block = {
          key: groupKey,
          ruangan: item.ruangan || '-',
          modul: item.modul || '-',
          age_group: item.age_group || '-',
          class_type: item.class_type || '-',
          students: []
        };
        map[t][m].push(block);
      }
      block.students.push(item);
    });
    return map;
  }, [filteredItems]);

  const isUnconfigured = Boolean(scheduleData?.unconfigured);

  return (
    <StyledScheduleMentorPage>
      {/* Header */}
      <div className="header-section">
        <div>
          <h1 className="page-title">
            <span className="icon-badge">
              <FiCalendar />
            </span>
            Schedule Mentor
          </h1>
          <p className="page-subtitle">
            Jadwal mengajar harian seluruh mentor dari Booking Schedule (kecuali hari Minggu &amp; status non-aktif).
          </p>
        </div>

        <Tooltip label="Sinkronkan ulang jadwal dari Google Sheets" hasArrow>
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
            Sinkronkan Data
          </Button>
        </Tooltip>
      </div>

      {isUnconfigured && (
        <Alert status="warning" borderRadius="12px" mb={4}>
          <AlertIcon />
          <Box>
            <AlertTitle>Endpoint GAS Mentor Belum Dikonfigurasi</AlertTitle>
            <AlertDescription fontSize="sm">
              Deploy script di <code>gas/mentor/WebApi.js</code> lalu isi <code>VITE_API_MENTOR_ENDPOINT</code> di file{' '}
              <code>.env.local</code> dan environment Vercel.
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {/* Controls Bar */}
      <div className="controls-bar">
        <div className="date-nav-group">
          <IconButton
            size="sm"
            icon={<FiChevronLeft />}
            aria-label="Tanggal Sebelumnya"
            onClick={() => handleStepDate(-1)}
            borderRadius="8px"
          />
          <Select
            size="sm"
            maxW="280px"
            borderRadius="8px"
            fontWeight="600"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedMentorFilter('ALL');
            }}
          >
            {dateOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <IconButton
            size="sm"
            icon={<FiChevronRight />}
            aria-label="Tanggal Berikutnya"
            onClick={() => handleStepDate(1)}
            borderRadius="8px"
          />
          <Button
            size="sm"
            variant="ghost"
            colorScheme="orange"
            onClick={() => setSelectedDate(getDefaultDateYMD())}
          >
            Hari Ini
          </Button>
        </div>

        <div className="filter-group">
          <Select
            size="sm"
            maxW="180px"
            borderRadius="8px"
            value={selectedMentorFilter}
            onChange={(e) => setSelectedMentorFilter(e.target.value)}
          >
            <option value="ALL">Semua Mentor ({allMentors.length})</option>
            {allMentors.map((m) => (
              <option key={m} value={m}>
                {m} {myMentorCode && m === myMentorCode ? '(Saya)' : ''}
              </option>
            ))}
          </Select>

          <InputGroup size="sm" maxW="240px">
            <InputLeftElement pointerEvents="none">
              <FiSearch color="#A0AEC0" />
            </InputLeftElement>
            <Input
              placeholder="Cari nama siswa..."
              value={searchStudent}
              onChange={(e) => setSearchStudent(e.target.value)}
              borderRadius="8px"
            />
          </InputGroup>
        </div>
      </div>

      {/* Legend Bar */}
      <div className="legend-bar">
        <span className="legend-title">Legend Status:</span>
        {STATUS_LEGEND.map((item) => (
          <span
            key={item.label}
            className="legend-chip"
            style={{ backgroundColor: item.bg, color: item.text }}
          >
            {item.label}
          </span>
        ))}
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Mentor Bertugas</span>
          <span className="stat-value">
            <Flex align="center" gap={2}>
              <FiUsers size={18} color="#FE7743" />
              {visibleMentors.length} Mentor
            </Flex>
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Slot Jam Aktif</span>
          <span className="stat-value">
            <Flex align="center" gap={2}>
              <FiClock size={18} color="#3182CE" />
              {visibleTimes.length} Jam
            </Flex>
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Siswa Terjadwal</span>
          <span className="stat-value">{filteredItems.length} Siswa</span>
        </div>
      </div>

      {/* Matrix Table */}
      {isLoading ? (
        <Box>
          <Skeleton height="48px" borderRadius="12px" mb={3} />
          <Skeleton height="420px" borderRadius="14px" />
        </Box>
      ) : error ? (
        <Alert status="error" borderRadius="12px">
          <AlertIcon />
          <Box>
            <AlertTitle>Gagal memuat jadwal mentor</AlertTitle>
            <AlertDescription fontSize="sm">{error.message}</AlertDescription>
          </Box>
        </Alert>
      ) : visibleMentors.length === 0 || visibleTimes.length === 0 ? (
        <div className="matrix-wrapper">
          <div className="empty-state">
            <Text fontSize="lg" fontWeight="700" mb={1}>
              Tidak ada jadwal pada tanggal ini
            </Text>
            <Text fontSize="sm">
              Tanggal {selectedDate} mungkin hari libur atau belum ada siswa terjadwal di Booking Schedule.
            </Text>
          </div>
        </div>
      ) : (
        <div className="matrix-wrapper">
          <table className="schedule-matrix">
            <thead>
              <tr>
                <th className="time-col-header">Jam</th>
                {visibleMentors.map((mentorCode) => {
                  const isMe = myMentorCode && mentorCode === myMentorCode;
                  return (
                    <th key={mentorCode} className={isMe ? 'is-me' : ''}>
                      <Flex align="center" justify="center" gap={2}>
                        <span>{mentorCode}</span>
                        {isMe && (
                          <Badge colorScheme="yellow" fontSize="0.68rem" borderRadius="full">
                            Saya
                          </Badge>
                        )}
                      </Flex>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visibleTimes.map((timeSlot) => (
                <tr key={timeSlot}>
                  <td className="time-cell">{timeSlot}</td>
                  {visibleMentors.map((mentorCode) => {
                    const blocks = gridMap[timeSlot]?.[mentorCode] || [];
                    return (
                      <td key={`${timeSlot}-${mentorCode}`} className="slot-cell">
                        {blocks.map((block) => {
                          const modulStyle = getModulStyle(block.modul);
                          const headerLabel = [
                            String(block.modul || '').toUpperCase(),
                            block.age_group && block.age_group !== '-' ? block.age_group : null,
                            block.class_type
                          ]
                            .filter(Boolean)
                            .join(' | ');

                          return (
                            <div key={block.key} className="class-block">
                              <div
                                className="class-block-header"
                                style={{ backgroundColor: modulStyle.bg, color: modulStyle.text }}
                              >
                                <div className="room-cell">{block.ruangan}</div>
                                <div className="modul-cell">{headerLabel}</div>
                              </div>

                              {block.students.map((student, sIdx) => {
                                const stStyle = getStatusStyle(student.status);
                                const studentLabel = student.umur
                                  ? `${student.student_name} - ${student.umur}`
                                  : student.student_name;

                                return (
                                  <div
                                    key={`${student.row}-${sIdx}`}
                                    className="student-row"
                                    style={{ backgroundColor: stStyle.bg, color: stStyle.text }}
                                  >
                                    <div className="lang-cell">{student.bahasa || '-'}</div>
                                    <div className="student-name-cell">{studentLabel}</div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StyledScheduleMentorPage>
  );
}

export default ScheduleMentorPage;

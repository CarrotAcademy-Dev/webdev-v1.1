/**
 * Mentor Division API Service
 *
 * Handles Mentor schedule API calls:
 * - Get Mentor Schedule by Date (Spreadsheet: Booking Schedule 2026 / Jadwal Bulanan)
 */

import { createApiService } from '@/services/baseApiService';
import { API_CONFIG } from '@/config/api.config';
import { logger } from '@/utils/logger';
import { logError } from '@/utils/errorHandler';

const mentorService = createApiService({
  endpoints: {
    mentor: API_CONFIG.endpoints.mentor
  },
  serviceName: 'Mentor'
});

/**
 * Get mentor schedule for a specific date (YYYY-MM-DD)
 * Endpoint: GET ?action=get-schedule&date=YYYY-MM-DD
 * @param {string} date - YYYY-MM-DD
 * @returns {Promise<{ date: string, mentors: string[], times: string[], items: Array }>}
 */
export const getMentorSchedule = async (date) => {
  try {
    logger.debug('[Mentor API] Fetching schedule', { date });
    if (!API_CONFIG.endpoints.mentor) {
      return {
        date,
        mentors: [],
        times: [],
        items: [],
        unconfigured: true
      };
    }

    const response = await mentorService.get(
      'mentor',
      'get-schedule',
      date ? { date } : {},
      { injectUser: false }
    );

    return response || {
      date,
      mentors: [],
      times: [],
      items: []
    };
  } catch (error) {
    logError(error, { context: 'getMentorSchedule', service: 'Mentor', date });
    throw error;
  }
};

/**
 * Get today's Student Report rows for a specific mentor codeName
 * Endpoint: GET ?action=get-student-report-schedule&mentor=CODE
 * @param {string} mentorCode - e.g. "PA", "NV"
 * @returns {Promise<{ date: string, mentor: string, available_mentors: string[], items: Array }>}
 */
export const getStudentReportSchedule = async (mentorCode) => {
  try {
    logger.debug('[Mentor API] Fetching Student Report schedule', { mentorCode });
    if (!API_CONFIG.endpoints.mentor) {
      return {
        date: '',
        mentor: mentorCode || '',
        available_mentors: [],
        items: [],
        unconfigured: true
      };
    }

    const response = await mentorService.get(
      'mentor',
      'get-student-report-schedule',
      mentorCode ? { mentor: mentorCode } : {},
      { injectUser: false }
    );

    return response || {
      date: '',
      mentor: mentorCode || '',
      available_mentors: [],
      items: []
    };
  } catch (error) {
    logError(error, { context: 'getStudentReportSchedule', service: 'Mentor', mentorCode });
    throw error;
  }
};

import axios from 'axios';
import { basePath } from './asset';

/**
 * Same-origin API client using Laravel's session + CSRF cookie flow.
 * `basePath` keeps requests correct when served from a subdirectory.
 */
const api = axios.create({
    baseURL: basePath + '/api',
    withCredentials: true,
    withXSRFToken: true,
    headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

export default api;

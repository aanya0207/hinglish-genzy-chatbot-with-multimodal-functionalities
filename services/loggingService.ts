import { LogEntry } from '../types';

/**
 * Logs a conversation turn to the browser's console in a structured JSON format.
 * In a production application, this would send the log to a secure backend service.
 * @param logEntry The structured log data.
 */
export const logConversation = (logEntry: LogEntry): void => {
    // For this client-side application, we log to the console.
    // This simulates writing to a JSON log file for auditing and debugging.
    console.log("--- CONVERSATION LOG ---");
    console.log(JSON.stringify(logEntry, null, 2));
    console.log("------------------------");
};

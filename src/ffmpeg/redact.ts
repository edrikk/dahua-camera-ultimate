/**
 * Hide camera credentials and SRTP keys in an FFmpeg command line before it is logged.
 */
export function redactArgs(args: string): string {
  return args
    .replace(/\/\/[^@/\s]+@/g, '//***@')
    .replace(/srtp_out_params \S+/g, 'srtp_out_params ***');
}

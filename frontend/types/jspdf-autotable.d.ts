declare module 'jspdf-autotable' {
  import { jsPDF } from 'jspdf';

  interface CellHookData {
    cell: any;
    row: any;
    column: any;
    section: string;
  }

  interface UserOptions {
    head?: any[][];
    body?: any[][];
    foot?: any[][];
    startY?: number;
    margin?: number | { top?: number; right?: number; bottom?: number; left?: number };
    theme?: 'striped' | 'grid' | 'plain';
    styles?: any;
    headStyles?: any;
    bodyStyles?: any;
    footStyles?: any;
    alternateRowStyles?: any;
    columnStyles?: { [key: number | string]: any };
    didDrawCell?: (data: CellHookData) => void;
    didDrawPage?: (data: any) => void;
    willDrawCell?: (data: CellHookData) => void;
    willDrawPage?: (data: any) => void;
    [key: string]: any;
  }

  export default function autoTable(doc: jsPDF, options: UserOptions): void;
}

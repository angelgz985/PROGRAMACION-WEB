export interface ExcelData {
  instituciones: any[];
  carreras: any[];
  usuarios: any[];
}

export interface ExportOptions {
  format: 'json' | 'txt';
  includeUsers: boolean;
  includeInstitutions: boolean;
  includeCareers: boolean;
}

export * from './users.model';
export * from './tecs.model';
export * from './career.model';

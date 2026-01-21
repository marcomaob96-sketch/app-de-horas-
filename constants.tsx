
import { ClinicInfo, User } from './types';

export const CLINIC_DATA: ClinicInfo = {
  name: "Clínica Dental José Antonio",
  cif: "B-87654321",
  address: "Calle Mayor 45, Planta 1, Madrid"
};

export const MOCK_USERS: User[] = [
  {
    id: 'worker-001',
    name: 'Dr. Alberto Sánchez',
    dni: '12345678X',
    ssn: '281234567890',
    role: 'worker',
    position: 'Odontólogo General'
  },
  {
    id: 'worker-002',
    name: 'Dra. Elena Martínez',
    dni: '87654321Y',
    ssn: '289988776655',
    role: 'worker',
    position: 'Ortodoncista'
  },
  {
    id: 'worker-003',
    name: 'Carlos Ruiz',
    dni: '45678912Z',
    ssn: '284455667788',
    role: 'worker',
    position: 'Higienista Dental'
  },
  {
    id: 'worker-004',
    name: 'Lucía Gómez',
    dni: '23456789M',
    ssn: '282233445566',
    role: 'worker',
    position: 'Recepcionista'
  },
  {
    id: 'worker-005',
    name: 'Jorge Pardo',
    dni: '34567890L',
    ssn: '285566778899',
    role: 'worker',
    position: 'Auxiliar de Odontología'
  }
];

export const APP_REQUIREMENTS = [
  "Registro inmutable de jornada (Art. 34.9 ET)",
  "Garantía de no alteración de registros",
  "Cómputo automático de horas efectivas",
  "Centro de corrección de errores mediante anexo",
  "Exportación PDF para Inspección de Trabajo",
  "Geolocalización opcional verificada"
];

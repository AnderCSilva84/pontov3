import {useSyncExternalStore} from 'react';
import {observarGoogle,googleOcupado} from '../services/googleAuth';
export default function useGoogleOcupado(){return useSyncExternalStore(observarGoogle,googleOcupado,()=>false);}

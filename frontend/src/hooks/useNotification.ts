import { useCallback, useMemo } from 'react';
import Swal from 'sweetalert2';

export const useNotification = () => {
  const success = useCallback((message: string) => {
    void Swal.fire({
      icon: 'success',
      title: message,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      showCloseButton: true,
      timer: 2200,
      timerProgressBar: true,
      heightAuto: false,
      customClass: {
        popup: 'app-toast',
      },
    });
  }, []);

  const error = useCallback((message: string) => {
    void Swal.fire({
      icon: 'error',
      title: 'Error',
      text: message,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      showCloseButton: true,
      timer: 3200,
      timerProgressBar: true,
      heightAuto: false,
      customClass: {
        popup: 'app-toast',
      },
    });
  }, []);

  const confirm = useCallback(async (message: string): Promise<boolean> => {
    const result = await Swal.fire({
      title: 'Confirmar accion',
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Si, continuar',
      cancelButtonText: 'Cancelar',
    });

    return result.isConfirmed;
  }, []);

  return useMemo(() => ({ success, error, confirm }), [confirm, error, success]);
};

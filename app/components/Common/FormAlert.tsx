import {Image} from '@shopify/hydrogen';

interface FormAlertProps {
  success?: boolean;
  message?: string;
}

export function FormAlert({success, message}: FormAlertProps) {
  // If there is no message or success is undefined, don't render anything
  if (!message) return null;

  const isSuccess = success === true;

  // Configuration for dynamic styling and icons
  const config = {
    container: isSuccess 
      ? 'border-[#c3e6cb] bg-[#d4edda] text-[#155724]' 
      : 'border-[#f5c6cb] bg-[#f8d7da] text-[#721c24]',
    icon: isSuccess 
      ? '/assets/images/icons/fa-check-circle.svg' 
      : '/assets/images/icons/fa-exclamation-circle.svg',
    alt: isSuccess ? 'Check Circle' : 'Exclamation Circle',
  };

  return (
    <div className="lg:col-span-4 col-span-12">
      <div className={`relative py-3 px-5 mb-4 border rounded flex items-center gap-2 ${config.container}`}>
        <Image 
          src={config.icon} 
          alt={config.alt} 
          className="w-5!" 
        />
        <span className="text-p-14">{message}</span>
      </div>
    </div>
  );
}
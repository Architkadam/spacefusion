interface VideoBackgroundProps {
  children: React.ReactNode;
}

export default function VideoBackground({ children }: VideoBackgroundProps) {
  return (
    <div className="relative min-h-screen">
      {/* Background Video */}
      <div className="fixed inset-0 z-0">
        <video 
          autoPlay 
          muted 
          loop 
          className="w-full h-full object-cover"
          data-testid="background-video"
        >
          <source 
            src="https://player.vimeo.com/external/369070977.hd.mp4?s=c88f8c35d0f1cfde4b07bcfe65d7c0a3b48c3cae&profile_id=175" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-black bg-opacity-70"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

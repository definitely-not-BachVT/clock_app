import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Fireworks } from './components/Fireworks';

type TimerMode = 'countdown' | 'countup';

export default function App() {
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [targetTime, setTargetTime] = useState<number>(60); // seconds
  const [currentTime, setCurrentTime] = useState<number>(60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [inputMinutes, setInputMinutes] = useState<string>('1');
  const [inputSeconds, setInputSeconds] = useState<string>('0');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (mode === 'countdown') {
            const newTime = prev - 0.01;
            if (newTime <= 0) {
              setIsRunning(false);
              setIsCompleted(true);
              return 0;
            }
            return newTime;
          } else {
            const newTime = prev + 0.01;
            if (newTime >= targetTime) {
              setIsRunning(false);
              setIsCompleted(true);
              return targetTime;
            }
            return newTime;
          }
        });
      }, 10); // 10ms = 0.01 giây
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted, mode, targetTime]);

  const handleStart = () => {
    const minutes = parseInt(inputMinutes) || 0;
    const seconds = parseInt(inputSeconds) || 0;
    const totalSeconds = minutes * 60 + seconds;

    if (totalSeconds <= 0) {
      alert('Vui lòng nhập thời gian hợp lệ!');
      return;
    }

    setTargetTime(totalSeconds);
    setCurrentTime(mode === 'countdown' ? totalSeconds : 0);
    setIsRunning(true);
    setIsCompleted(false);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleResume = () => {
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsCompleted(false);
    setCurrentTime(mode === 'countdown' ? targetTime : 0);
  };

  const handleSpeedUp = () => {
    setCurrentTime(prev => {
      if (mode === 'countdown') {
        // Trừ 3.6 giây để nhanh hơn về 0
        const newTime = prev - 3.6;
        if (newTime <= 0) {
          setIsRunning(false);
          setIsCompleted(true);
          return 0;
        }
        return newTime;
      } else {
        // Cộng 3.6 giây để nhanh hơn đến mục tiêu
        const newTime = prev + 3.6;
        if (newTime >= targetTime) {
          setIsRunning(false);
          setIsCompleted(true);
          return targetTime;
        }
        return newTime;
      }
    });
  };

  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    const wholeSecs = Math.floor(secs);
    const decimal = (secs - wholeSecs).toFixed(2).substring(1); // Lấy phần thập phân (ví dụ: ".45")

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${wholeSecs.toString().padStart(2, '0')}${decimal}`;
    }
    return `${mins.toString().padStart(2, '0')}:${wholeSecs.toString().padStart(2, '0')}${decimal}`;
  };

  const getProgress = (): number => {
    if (mode === 'countdown') {
      return ((targetTime - currentTime) / targetTime) * 100;
    } else {
      return (currentTime / targetTime) * 100;
    }
  };

  return (
    <div className="size-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      {isCompleted && <Fireworks />}
      
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl text-center">⏱️ Bộ Đếm Thời Gian</CardTitle>
          <CardDescription className="text-center">
            Chọn chế độ đếm ngược hoặc đếm tiến
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs 
            value={mode} 
            onValueChange={(value) => {
              setMode(value as TimerMode);
              setIsRunning(false);
              setIsCompleted(false);
            }}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="countdown">Đếm Ngược</TabsTrigger>
              <TabsTrigger value="countup">Đếm Tiến</TabsTrigger>
            </TabsList>
            
            <TabsContent value="countdown" className="space-y-4">
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Đếm ngược từ thời gian đã đặt về 0
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="countup" className="space-y-4">
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Đếm tiến từ 0 đến thời gian đã đặt
                </p>
              </div>
            </TabsContent>
          </Tabs>

          {!isRunning && currentTime === (mode === 'countdown' ? targetTime : 0) && !isCompleted && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minutes">Phút</Label>
                  <Input
                    id="minutes"
                    type="number"
                    min="0"
                    value={inputMinutes}
                    onChange={(e) => setInputMinutes(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seconds">Giây</Label>
                  <Input
                    id="seconds"
                    type="number"
                    min="0"
                    max="59"
                    value={inputSeconds}
                    onChange={(e) => setInputSeconds(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              
              <Button onClick={handleStart} className="w-full" size="lg">
                <Play className="mr-2 h-5 w-5" />
                Bắt Đầu
              </Button>
            </div>
          )}

          {(isRunning || (currentTime !== (mode === 'countdown' ? targetTime : 0) && !isCompleted)) && (
            <>
              <div className="text-center py-8">
                <div className="text-6xl font-bold text-primary mb-4">
                  {formatTime(currentTime)}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-[10ms] ease-linear"
                    style={{ width: `${getProgress()}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {mode === 'countdown' ? 'Đếm ngược' : 'Đếm tiến'} • {Math.round(getProgress())}%
                </p>
              </div>

              <div className="flex gap-2">
                {isRunning ? (
                  <Button onClick={handlePause} variant="outline" className="flex-1">
                    <Pause className="mr-2 h-4 w-4" />
                    Tạm Dừng
                  </Button>
                ) : (
                  <Button onClick={handleResume} variant="outline" className="flex-1">
                    <Play className="mr-2 h-4 w-4" />
                    Tiếp Tục
                  </Button>
                )}
                
                <Button onClick={handleReset} variant="outline" className="flex-1">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Đặt Lại
                </Button>
              </div>

              {isRunning && (
                <Button 
                  onClick={handleSpeedUp} 
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                >
                  <Zap className="mr-2 h-5 w-5" />
                  Tăng Tốc (+/- 3.6 giây)
                </Button>
              )}
            </>
          )}

          {isCompleted && (
            <div className="text-center space-y-4 py-8">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-green-600">
                Hoàn Thành!
              </h3>
              <p className="text-muted-foreground">
                Bạn đã hoàn thành {mode === 'countdown' ? 'đếm ngược' : 'đếm tiến'} thành công!
              </p>
              <Button onClick={handleReset} size="lg" className="w-full">
                <RotateCcw className="mr-2 h-5 w-5" />
                Bắt Đầu Lại
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
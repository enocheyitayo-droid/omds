import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! 👋 I'm here to help you find the perfect affordable home. Ask me about our listings, neighborhoods, or anything else!",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatMutation = trpc.system.notifyOwner.useMutation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Simulate AI response with context about the listings
      const systemPrompt = `You are a helpful assistant for Low Income Organizations, a real estate company specializing in affordable housing in Canada. 
      You help visitors find affordable homes, answer questions about properties, neighborhoods, and the application process.
      Be friendly, professional, and concise. If asked about specific listings, provide general information about what we offer.
      Always encourage visitors to view our listings or contact us for more information.`;

      // In a real implementation, this would call an LLM API
      // For now, we'll provide helpful responses based on keywords
      let assistantResponse = "";

      const lowerInput = inputValue.toLowerCase();

      if (
        lowerInput.includes("price") ||
        lowerInput.includes("cost") ||
        lowerInput.includes("rent")
      ) {
        assistantResponse =
          "Our listings range from $900 to $1,700 per month, depending on location and property size. We focus on providing affordable housing across major Canadian cities including Toronto, Vancouver, Montreal, and more. Would you like to browse our current listings?";
      } else if (
        lowerInput.includes("bedroom") ||
        lowerInput.includes("bed") ||
        lowerInput.includes("bathroom")
      ) {
        assistantResponse =
          "We offer a variety of properties ranging from cozy 1-bedroom apartments to spacious 2-bedroom units. Each property is carefully selected to meet affordability standards while maintaining quality. Check out our listings to find your perfect match!";
      } else if (
        lowerInput.includes("location") ||
        lowerInput.includes("city") ||
        lowerInput.includes("province")
      ) {
        assistantResponse =
          "We have affordable housing options across Canada, including Toronto, Vancouver, Montreal, Calgary, Edmonton, Winnipeg, Halifax, and Quebec City. Each location offers unique neighborhoods and amenities. Browse our listings to explore properties in your preferred city!";
      } else if (
        lowerInput.includes("apply") ||
        lowerInput.includes("application") ||
        lowerInput.includes("how")
      ) {
        assistantResponse =
          "To apply for one of our properties, simply browse our listings, click on a property you're interested in, and fill out the inquiry form. Our team will get back to you with next steps. You can also contact us directly for assistance!";
      } else if (lowerInput.includes("contact") || lowerInput.includes("help")) {
        assistantResponse =
          "You can reach us through the contact form on our website, or send an email to info@lowincome.org. Our team is here to help you find affordable housing that meets your needs!";
      } else if (lowerInput.includes("available") || lowerInput.includes("vacant")) {
        assistantResponse =
          "We have several properties currently available! Our listings are updated regularly. Check out our featured listings section to see what's available right now in your preferred location.";
      } else {
        assistantResponse =
          "That's a great question! I'm here to help you find affordable housing. Feel free to ask me about our listings, pricing, locations, or the application process. You can also browse our full catalog of properties!";
      }

      // Add assistant response
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: assistantResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      toast.error("Failed to send message");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-accent hover:bg-accent/90 text-accent-foreground rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40 border-2 border-accent-foreground/20"
        title="Chat with us"
      >
        {isOpen ? <X size={24} /> : <span className="text-xl">💬</span>}
      </button>

      {/* Chat Widget */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[calc(100vw-2rem)] md:w-96 h-[calc(100vh-8rem)] md:h-[500px] max-h-96 md:max-h-none bg-card border-2 border-primary rounded-lg shadow-2xl flex flex-col z-40 animate-in fade-in slide-in-from-bottom-4">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-4 rounded-t-lg flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Low Income Housing Assistant</h3>
              <p className="text-xs opacity-90">Always here to help</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground hover:opacity-80 transition-opacity"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none border border-border"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-foreground px-4 py-2 rounded-lg border border-border flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-border bg-card rounded-b-lg"
          >
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="Ask me anything..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Send size={18} />
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

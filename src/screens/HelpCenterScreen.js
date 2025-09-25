import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  TextInput, KeyboardAvoidingView, Platform, 
  FlatList, Image, Modal, Dimensions 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  darkTeal: '#0F4C5C',
  gray: '#888',
  lightGray: '#E0E0E0',
};

const HelpCenterScreen = ({ navigation }) => {
  const [activeCategory, setActiveCategory] = useState('general');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatVisible, setChatVisible] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const chatScrollRef = useRef();
  
  const faqs = [
    {
      id: '1',
      question: 'How do I book a service?',
      answer: 'To book a service, go to the Services tab, select the service you need, choose a provider, pick a date and time, and confirm your booking.',
      category: 'booking'
    },
    {
      id: '2',
      question: 'How can I pay for services?',
      answer: 'We accept credit/debit cards and mobile payments. You can add your payment methods in the Payment section of your profile.',
      category: 'payment'
    },
    {
      id: '3',
      question: 'Can I cancel a booking?',
      answer: 'Yes, you can cancel bookings up to 24 hours before the scheduled time without any charges. Later cancellations may incur fees.',
      category: 'cancellation'
    },
    {
      id: '4',
      question: 'How do I become a service provider?',
      answer: 'Go to your profile, tap "Become a Provider", fill out the registration form, and submit required documents for verification.',
      category: 'provider'
    },
    {
      id: '5',
      question: 'What if I have issues with a service?',
      answer: 'Contact our support team immediately. You can also rate the service provider and leave feedback in the booking history section.',
      category: 'issues'
    },
    {
      id: '6',
      question: 'How do I change my account information?',
      answer: 'Go to your Profile, tap the edit icon, make your changes, and save. Some changes may require verification.',
      category: 'account'
    },
  ];
  
  const filteredFaqs = faqs.filter(faq => 
    activeCategory === 'general' || faq.category === activeCategory
  );

  const categories = [
    { id: 'general', name: 'General' },
    { id: 'booking', name: 'Booking' },
    { id: 'payment', name: 'Payment' },
    { id: 'cancellation', name: 'Cancellation' },
    { id: 'account', name: 'Account' },
  ];

  const botResponses = [
    "I'd be happy to help with that!",
    "Let me check that for you...",
    "That's a great question!",
    "I can assist you with this.",
    "Here's what I found:"
  ];

  const botKnowledge = {
    "book": {
      answer: "You can book services through our app by selecting the service category, choosing a provider, and picking a time slot. Would you like me to guide you through the process?",
      suggestions: ["How to choose a provider?", "What services are available?", "Can I book recurring services?"]
    },
    "payment": {
      answer: "We accept all major credit cards and mobile payment methods. Your payment information is securely stored. You can add or update payment methods in your profile settings.",
      suggestions: ["Is payment information secure?", "Can I use PayPal?", "What if my payment fails?"]
    },
    "cancel": {
      answer: "You can cancel bookings up to 24 hours before the appointment without any charges. For cancellations within 24 hours, a small fee may apply depending on the service provider's policy.",
      suggestions: ["How to cancel a booking?", "What is the cancellation fee?", "Can I reschedule instead?"]
    },
    "provider": {
      answer: "To become a provider, go to your profile and complete the application form with your qualifications, experience, and service areas. Our team will review your application within 3 business days.",
      suggestions: ["What documents are needed?", "How much can I earn?", "What services can I offer?"]
    },
    "account": {
      answer: "Update your account details in the Profile section. For security reasons, email and phone number changes require verification through a code sent to your current contact information.",
      suggestions: ["How to change password?", "Can I delete my account?", "Why do I need verification?"]
    },
    "support": {
      answer: "Our support team is available 24/7 at support@aquahelp.com or by calling +1-800-HELP-NOW. For faster service, have your account email ready.",
      suggestions: ["What are support hours?", "How long for response?", "Can I chat with a human?"]
    },
    "service": {
      answer: "We offer plumbing, electrical, cleaning, gardening, and home maintenance services. New services are added regularly based on customer demand.",
      suggestions: ["Do you offer commercial services?", "Are services available on weekends?", "What areas do you cover?"]
    },
    "default": {
      answer: "I'm here to help with any questions about our services. You can ask about booking, payments, cancellations, or account management.",
      suggestions: [
        "How to book a service?", 
        "What payment methods do you accept?", 
        "How do I become a provider?",
        "How to contact support?"
      ]
    }
  };

  const getBotResponse = (userMessage) => {
    userMessage = userMessage.toLowerCase();
    let response = botKnowledge.default;
    
    if (userMessage.includes('book') || userMessage.includes('schedule')) {
      response = botKnowledge.book;
    } else if (userMessage.includes('pay') || userMessage.includes('payment')) {
      response = botKnowledge.payment;
    } else if (userMessage.includes('cancel') || userMessage.includes('refund')) {
      response = botKnowledge.cancel;
    } else if (userMessage.includes('provider') || userMessage.includes('work')) {
      response = botKnowledge.provider;
    } else if (userMessage.includes('account') || userMessage.includes('profile')) {
      response = botKnowledge.account;
    } else if (userMessage.includes('support') || userMessage.includes('contact')) {
      response = botKnowledge.support;
    } else if (userMessage.includes('service') || userMessage.includes('offer')) {
      response = botKnowledge.service;
    }
    
    const randomIntro = botResponses[Math.floor(Math.random() * botResponses.length)];
    return {
      text: `${randomIntro} ${response.answer}`,
      suggestions: response.suggestions
    };
  };

  const handleSendMessage = (message = null) => {
    const msg = message || inputText;
    if (!msg.trim()) return;
    
    // Add user message
    const newMessage = { id: Date.now().toString(), text: msg, sender: 'user' };
    setMessages(prev => [...prev, newMessage]);
    
    if (!message) setInputText('');
    
    // Clear suggestions while bot is typing
    setSuggestions([]);
    
    // Show typing indicator
    setIsTyping(true);
    
    // Simulate bot response after delay
    setTimeout(() => {
      setIsTyping(false);
      
      const botResponse = getBotResponse(msg);
      const botMessage = { 
        id: Date.now().toString() + 'b', 
        text: botResponse.text, 
        sender: 'bot' 
      };
      
      setMessages(prev => [...prev, botMessage]);
      setSuggestions(botResponse.suggestions);
    }, 1500);
  };

  const renderMessage = ({ item }) => (
    <View style={[
      styles.messageBubble, 
      item.sender === 'user' ? styles.userBubble : styles.botBubble
    ]}>
      {item.sender === 'bot' && (
        <Image 
          source={require('../assets/images/chatbot.png')} 
          style={styles.botAvatar} 
        />
      )}
      <LinearGradient
        colors={item.sender === 'user' ? [COLORS.secondary, COLORS.darkTeal] : ['#f0f0f0', '#e0e0e0']}
        style={[
          styles.messageContent,
          item.sender === 'user' ? styles.userMessageContent : styles.botMessageContent
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={item.sender === 'user' ? styles.userMessageText : styles.botMessageText}>
          {item.text}
        </Text>
      </LinearGradient>
      {item.sender === 'user' && (
        <Image 
          source={require('../assets/profile-pic.png')} 
          style={styles.userAvatar} 
        />
      )}
    </View>
  );

  const renderSuggestion = (suggestion) => (
    <TouchableOpacity
      key={suggestion}
      style={styles.suggestionItem}
      onPress={() => handleSendMessage(suggestion)}
    >
      <Text style={styles.suggestionText}>{suggestion}</Text>
    </TouchableOpacity>
  );

  const openChat = () => {
    setChatVisible(true);
    // Add welcome message when opening chat
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        text: "Hi there! I'm AquaBot. How can I assist you today? Here are some common questions:",
        sender: 'bot'
      }]);
      setSuggestions(botKnowledge.default.suggestions);
    }
  };

  const closeChat = () => {
    setChatVisible(false);
  };

  useEffect(() => {
    if (chatVisible && chatScrollRef.current) {
      setTimeout(() => {
        chatScrollRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, chatVisible, suggestions]);

  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={[COLORS.primary, COLORS.secondary]} 
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categories}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                activeCategory === category.id && styles.activeCategory
              ]}
              onPress={() => setActiveCategory(category.id)}
            >
              <Text style={[
                styles.categoryText,
                activeCategory === category.id && styles.activeCategoryText
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <View style={styles.faqContainer}>
          {filteredFaqs.map(faq => (
            <View key={faq.id} style={styles.faqItem}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Text style={styles.faqAnswer}>{faq.answer}</Text>
            </View>
          ))}
        </View>
        
        <View style={styles.supportCard}>
          <View style={styles.supportHeader}>
            <MaterialCommunityIcons name="headset" size={28} color={COLORS.primary} />
            <Text style={styles.supportTitle}>24/7 Customer Support</Text>
          </View>
          <Text style={styles.supportText}>
            Our support team is available around the clock to assist you with any issues or questions.
          </Text>
          
          <View style={styles.supportButtons}>
            <TouchableOpacity style={styles.supportButton}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.darkTeal]}
                style={styles.supportButtonGradient}
              >
                <Ionicons name="call" size={20} color={COLORS.white} />
                <Text style={styles.supportButtonText}>Call Now</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.supportButton}>
              <LinearGradient
                colors={[COLORS.secondary, COLORS.darkTeal]}
                style={styles.supportButtonGradient}
              >
                <Ionicons name="mail" size={20} color={COLORS.white} />
                <Text style={styles.supportButtonText}>Email Us</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      
      {/* Floating AquaBot Button */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={openChat}
      >
        <LinearGradient
          colors={[COLORS.secondary, COLORS.darkTeal]}
          style={styles.floatingButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Image 
            source={require('../assets/images/chatbot.png')} 
            style={styles.floatingBotAvatar} 
          />
        </LinearGradient>
      </TouchableOpacity>
      
      {/* Chat Modal */}
      <Modal
        visible={chatVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeChat}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.chatContainer}>
            <View style={styles.chatHeader}>
              <Image 
                source={require('../assets/images/chatbot.png')} 
                style={styles.chatBotAvatar} 
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.chatTitle}>AquaBot Assistant</Text>
                <Text style={styles.chatStatus}>
                  {isTyping ? 'Typing...' : 'Online • Ready to help'}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={closeChat}
              >
                <Ionicons name="close" size={28} color={COLORS.gray} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={messages}
              renderItem={renderMessage}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.messagesContainer}
              ref={chatScrollRef}
              onContentSizeChange={() => chatScrollRef.current.scrollToEnd({ animated: true })}
              style={{ flexGrow: 1 }}
            />
            
            {suggestions.length > 0 && !isTyping && (
              <View style={styles.suggestionsContainer}>
                <Text style={styles.suggestionsTitle}>Quick Questions:</Text>
                <View style={styles.suggestionsRow}>
                  {suggestions.slice(0, 2).map(renderSuggestion)}
                </View>
                <View style={styles.suggestionsRow}>
                  {suggestions.slice(2, 4).map(renderSuggestion)}
                </View>
              </View>
            )}
            
            {isTyping && (
              <View style={styles.typingContainer}>
                <Text style={styles.typingText}>AquaBot is typing</Text>
                <View style={styles.typingDots}>
                  <View style={[styles.typingDot, styles.dot1]} />
                  <View style={[styles.typingDot, styles.dot2]} />
                  <View style={[styles.typingDot, styles.dot3]} />
                </View>
              </View>
            )}
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Ask me anything..."
                value={inputText}
                onChangeText={setInputText}
                multiline
              />
              <TouchableOpacity 
                style={styles.sendButton}
                onPress={() => handleSendMessage()}
                disabled={!inputText.trim()}
              >
                <LinearGradient
                  colors={inputText.trim() ? [COLORS.secondary, COLORS.darkTeal] : [COLORS.gray, COLORS.lightGray]}
                  style={styles.sendButtonGradient}
                >
                  <Ionicons 
                    name="send" 
                    size={24} 
                    color={COLORS.white} 
                  />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 45,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 15,
  },
  categories: {
    marginBottom: 20,
  },
  categoriesContent: {
    paddingRight: 20,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activeCategory: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  activeCategoryText: {
    color: COLORS.white,
  },
  faqContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  faqItem: {
    marginBottom: 20,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: COLORS.darkTeal,
    lineHeight: 20,
  },
  supportCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  supportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  supportTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 10,
  },
  supportText: {
    fontSize: 14,
    color: COLORS.darkTeal,
    lineHeight: 22,
    marginBottom: 20,
  },
  supportButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  supportButton: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  supportButtonGradient: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    marginLeft: 10,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    zIndex: 20,
  },
  floatingButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  floatingBotAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  chatContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: height * 0.75,
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  chatBotAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  chatStatus: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 3,
  },
  closeButton: {
    padding: 5,
  },
  messagesContainer: {
    paddingBottom: 10,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'flex-end',
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  botBubble: {
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginLeft: 10,
  },
  messageContent: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 18,
  },
  userMessageContent: {
    borderBottomRightRadius: 4,
    backgroundColor: COLORS.secondary,
  },
  botMessageContent: {
    borderBottomLeftRadius: 4,
    backgroundColor: '#f0f0f0',
  },
  userMessageText: {
    color: COLORS.white,
    fontSize: 15,
  },
  botMessageText: {
    color: COLORS.primary,
    fontSize: 15,
  },
  suggestionsContainer: {
    marginVertical: 10,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkTeal,
    marginBottom: 8,
  },
  suggestionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  suggestionItem: {
    backgroundColor: COLORS.foam,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 15,
    width: '48%',
  },
  suggestionText: {
    color: COLORS.primary,
    fontSize: 13,
    textAlign: 'center',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    marginLeft: 10,
  },
  typingText: {
    fontSize: 12,
    color: COLORS.gray,
    marginRight: 8,
  },
  typingDots: {
    flexDirection: 'row',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
  },
  dot1: {
    opacity: 0.4,
    transform: [{ scale: 0.8 }],
  },
  dot2: {
    opacity: 0.7,
    transform: [{ scale: 0.9 }],
  },
  dot3: {
    opacity: 1,
    transform: [{ scale: 1 }],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 25,
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    minHeight: 50,
    maxHeight: 100,
    fontSize: 15,
  },
  sendButton: {
    borderRadius: 20,
    overflow: 'hidden',
    marginLeft: 8,
  },
  sendButtonGradient: {
    padding: 10,
    borderRadius: 20,
  },
});

export default HelpCenterScreen;